import assert from "node:assert";

function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`✓ ${name}`);
  } catch (e) {
    console.error(`✗ ${name}`);
    console.error(e);
    process.exitCode = 1;
  }
}

test("app module exports default", async () => {
  const mod = await import("./index.js");
  assert.ok(mod.default, "should export app");
});

console.log("\nAll tests completed.");
