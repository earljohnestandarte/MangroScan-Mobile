import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { chromium } from "playwright-core";

const root = resolve(process.env.MANGROSCAN_MOBILE_EXPORT ?? "dist");
const capture = process.env.MANGROSCAN_ACCESS_CAPTURE_DIR;
const verifyFlights = process.env.MANGROSCAN_VERIFY_FIELD_FLIGHT === "1";
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".ttf": "font/ttf" };
const server = createServer(async (request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
  const file = resolve(root, `.${pathname === "/" ? "/index.html" : extname(pathname) ? pathname : `${pathname}.html`}`);
  if (!file.startsWith(`${root}${sep}`)) { response.statusCode = 404; response.end(); return; }
  try {
    response.setHeader("Content-Type", types[extname(file)] ?? "application/octet-stream");
    response.end(await readFile(file));
  } catch {
    response.statusCode = 404;
    response.end();
  }
});

const identity = {
  user: { user_id: "expo-pilot", first_name: "Pilot", last_name: "Fixture", email: "pilot@example.test", status: "active" },
  roles: ["Drone Operator"], permissions: ["missions.read", "flights.read", "checklists.submit", "flights.start", "flights.complete", "media.read", "media.upload"],
  access_token: "expo-browser-fixture-token", expires_at: "2099-01-01T00:00:00Z",
};
const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, content-type, idempotency-key, x-request-id",
  "access-control-allow-methods": "GET, POST, PUT, OPTIONS",
};
const mission = { mission_id: "field-mission", site_id: "field-site", mission_code: "MSN-01", mission_title: "Canopy survey",
  mission_objective: "Capture canopy evidence", status: "in_progress", planned_start_at: "2099-01-01T08:00:00Z" };
const flight = { flight_session_id: "field-sortie", mission_id: mission.mission_id, drone_id: "field-drone", pilot_user_id: identity.user.user_id,
  flight_code: "SRT-01", flight_mode: "manual", status: "planned", quality_status: "pending", takeoff_location: null, landing_location: null };
let browser;
try {
  await new Promise((listening, reject) => server.listen(0, "127.0.0.1", listening).once("error", reject));
  const base = `http://127.0.0.1:${server.address().port}`;
  if (capture) await mkdir(capture, { recursive: true });
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" });
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: width < 768 ? 844 : 1000 } });
    let attempts = 0;
    let flightStatus = flight.status;
    let blockedComplete = false;
    let uploadBytes = 0;
    const actions = [];
    const checklists = [];
    await page.route("**/fixture-upload", (route) => {
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
      uploadBytes = route.request().postDataBuffer()?.length ?? 0;
      return route.fulfill({ status: 200, headers: cors });
    });
    await page.route("**/api/v1/**", (route) => {
      const path = new URL(route.request().url()).pathname.split("/api/v1")[1];
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
      if (path === "/auth/login") {
        attempts++;
        const credentials = route.request().postDataJSON();
        assert.equal(credentials.email, identity.user.email);
        if (credentials.password !== "Fixture42!") return route.fulfill({ status: 422, headers: cors,
          json: { error: { code: "INVALID_CREDENTIALS", message: "Email or password is incorrect." } } });
        return route.fulfill({ headers: cors, json: { data: identity } });
      }
      if (path === "/auth/me") return route.fulfill({ headers: cors, json: { data: identity } });
      if (verifyFlights) {
        const send = (data) => route.fulfill({ headers: cors, json: { data } });
        if (path === "/mobile/bootstrap") return send({ missions: [mission], flights: [{ ...flight, status: flightStatus }], tombstones: [] });
        if (path === "/sites") return send([{ site_id: mission.site_id, site_name: "North station", center_point: { type: "Point", coordinates: [123.125, 9.075] } }]);
        if (path === "/drones") return send([{ drone_id: flight.drone_id, drone_name: "Survey aircraft" }]);
        if (path === `/missions/${mission.mission_id}`) return send({ mission, team: [], flight_summary: {} });
        if (path === `/flights/${flight.flight_session_id}`) return send({ flight: { ...flight, status: flightStatus }, checklists });
        if (path === `/flights/${flight.flight_session_id}/checklists`) {
          const body = route.request().postDataJSON();
          assert.equal(body.checklist_type, flightStatus === "planned" ? "pre_flight" : "post_flight");
          assert.equal(body.overall_status, "passed");
          assert.equal(flightStatus === "flying", false);
          actions.push(body.checklist_type);
          const row = { ...body, checklist_id: `check-${checklists.length}`, flight_session_id: flight.flight_session_id,
            checked_by: identity.user.user_id, created_at: new Date().toISOString() };
          checklists.push(row);
          return send(row);
        }
        if (path === `/flights/${flight.flight_session_id}/start`) {
          assert.equal(flightStatus, "planned");
          actions.push("start");
          flightStatus = "flying";
          return send({ ...flight, status: flightStatus });
        }
        if (path === `/flights/${flight.flight_session_id}/complete`) {
          assert.equal(flightStatus, "flying");
          if (!blockedComplete) {
            blockedComplete = true;
            return route.fulfill({ status: 409, headers: cors, json: { error: { code: "CONFLICT", message: "Refresh the flight and try again." } } });
          }
          actions.push("complete");
          flightStatus = "completed";
          return send({ ...flight, status: flightStatus });
        }
        if (path === `/flights/${flight.flight_session_id}/media/uploads`) {
          const payload = route.request().postDataJSON();
          assert.equal(payload.file_name, "field-fixture.jpg");
          assert.equal(payload.file_type, "image");
          actions.push("upload");
          return send({ upload_id: "fixture-upload-id", upload_url: `${base}/fixture-upload`, storage_key: "synthetic" });
        }
        if (path === "/media/uploads/fixture-upload-id/complete") {
          actions.push("finalize");
          return send({ media_asset_id: "media-fixture" });
        }
      }
      return route.fulfill({ headers: cors, json: { data: [] } });
    });
    await page.goto(`${base}/login`);
    const submit = page.getByRole("button", { name: "Sign in", exact: true });
    await submit.waitFor();
    assert.equal(await submit.isDisabled(), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    if (capture) await page.screenshot({ path: join(capture, `mobile-expo-login-${width}.png`), fullPage: true });
    if (width === 390 || width === 768) {
      const email = page.getByLabel("Email address", { exact: true });
      await email.fill(identity.user.email);
      await email.press("Enter");
      const password = page.getByLabel("Password", { exact: true });
      assert.equal(await password.evaluate((input) => document.activeElement === input), true);
      await password.fill("wrong-password");
      await page.getByRole("button", { name: "Show password" }).click();
      assert.equal(await password.evaluate((input) => input.type), "text");
      await page.getByRole("button", { name: "Hide password" }).click();
      assert.equal(await password.getAttribute("type"), "password");
      await submit.click();
      await page.getByRole("alert").waitFor();
      assert.match(await page.getByRole("alert").innerText(), /email|password|sign.in/i);
      await password.fill("Fixture42!");
      await submit.click();
      await page.waitForURL((url) => url.pathname === "/");
      assert.equal(attempts, 2);
      if (verifyFlights) {
        await page.getByRole("button", { name: "Open assigned flight" }).click();
        await page.getByRole("button", { name: "Open pre-flight checklist" }).click();
        const saveChecklist = page.getByRole("button", { name: "Save checklist", exact: true });
        const chooseChecks = async () => {
          await page.getByText("6 items to check", { exact: true }).waitFor();
          assert.equal(await saveChecklist.isDisabled(), true);
          for (const control of await page.getByRole("button", { name: /, Pass$/ }).all()) await control.click();
          await saveChecklist.click();
        };
        await chooseChecks();
        await page.getByRole("button", { name: "Return to mission" }).click();
        const takeoff = page.getByRole("button", { name: "Record takeoff", exact: true });
        const confirm = page.getByRole("button", { name: "Confirm", exact: true });
        await takeoff.click();
        await page.getByRole("button", { name: "Cancel", exact: true }).click();
        assert.deepEqual(actions, ["pre_flight"]);
        await takeoff.click();
        await confirm.click();
        const complete = page.getByRole("button", { name: "Record flight completion", exact: true });
        await complete.click();
        await confirm.click();
        await page.getByRole("alert").waitFor();
        assert.equal(flightStatus, "flying");
        await confirm.click();
        await page.getByRole("button", { name: "Open post-flight checklist" }).click();
        await chooseChecks();
        await page.getByRole("button", { name: "Open capture uploads" }).click();
        const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.getByRole("button", { name: "Pick Files", exact: true }).click()]);
        await chooser.setFiles({ name: "field-fixture.jpg", mimeType: "image/jpeg", buffer: Buffer.from([0xff, 0xd8, 0xff, 0xd9]) });
        await page.getByText("field-fixture.jpg", { exact: true }).first().waitFor().catch(async (error) => {
          console.error("Upload fixture state", { actions, uploadBytes, page: (await page.locator("body").innerText()).slice(-1100) });
          throw error;
        });
        await page.getByRole("progressbar", { name: "Upload progress for field-fixture.jpg" }).waitFor();
        await page.getByRole("progressbar", { name: "Upload progress for field-fixture.jpg" }).and(page.locator('[aria-valuenow="100"]')).waitFor().catch(async (error) => {
          console.error("Upload fixture state", { actions, uploadBytes, page: (await page.locator("body").innerText()).slice(-1250) });
          throw error;
        });
        assert.deepEqual(actions, ["pre_flight", "start", "complete", "post_flight", "upload", "finalize"]);
        assert.equal(uploadBytes, 4);
        if (capture) await page.screenshot({ path: join(capture, `mobile-expo-uploads-${width}.png`), fullPage: true });
      }
    }
    await page.close();
  }
  console.log("Expo sign-in layout at six widths, keyboard focus, password visibility and sign-in recovery passed.");
} finally {
  await browser?.close();
  server.close();
}
