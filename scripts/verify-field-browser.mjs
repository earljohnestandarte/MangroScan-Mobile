import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { chromium } from "playwright-core";

const root = resolve(process.env.MANGROSCAN_MOBILE_EXPORT ?? "dist");
const capture = process.env.MANGROSCAN_ACCESS_CAPTURE_DIR;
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
  "access-control-allow-headers": "authorization, content-type",
  "access-control-allow-methods": "GET, POST, OPTIONS",
};
let browser;
try {
  await new Promise((listening, reject) => server.listen(0, "127.0.0.1", listening).once("error", reject));
  const base = `http://127.0.0.1:${server.address().port}`;
  if (capture) await mkdir(capture, { recursive: true });
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" });
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: width < 768 ? 844 : 1000 } });
    let attempts = 0;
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
    }
    await page.close();
  }
  console.log("Expo sign-in layout at six widths, keyboard focus, password visibility and sign-in recovery passed.");
} finally {
  await browser?.close();
  server.close();
}
