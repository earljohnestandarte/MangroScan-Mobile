import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? sourceFiles(path) : /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

describe("mobile production boundary", () => {
  const productionSource = ["app", "components", "services", "state"]
    .flatMap((directory) => sourceFiles(join(process.cwd(), directory)))
    .map((path) => readFileSync(path, "utf8"))
    .join("\n");

  it("does not import the removed static production dataset", () => {
    expect(productionSource).not.toMatch(/mockData|missionsSeed|currentUser/);
  });

  it("contains no AI, Roboflow, FastAPI, dev-tunnel, or custom API endpoint", () => {
    expect(productionSource).not.toMatch(/roboflow|fastapi|devtunnels|\/api\/v1|lmmxj4h1/i);
  });
});
