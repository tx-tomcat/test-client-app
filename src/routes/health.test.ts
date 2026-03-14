import assert from "node:assert";
import http from "node:http";

function test(name: string, fn: () => void | Promise<void>) {
  return (async () => {
    try {
      await fn();
      console.log(`✓ ${name}`);
    } catch (e) {
      console.error(`✗ ${name}`);
      console.error(e);
      process.exitCode = 1;
    }
  })();
}

async function request(path: string): Promise<{ status: number; body: any; headers: http.IncomingHttpHeaders }> {
  return new Promise((resolve, reject) => {
    const req = http.get(`http://localhost:3000${path}`, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        try {
          const body = JSON.parse(data);
          resolve({
            status: res.statusCode || 0,
            body,
            headers: res.headers,
          });
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on("error", reject);
  });
}

async function runTests() {
  // Import and start the server
  const mod = await import("../index.js");
  const app = mod.default;

  // Give the server a moment to start
  await new Promise((resolve) => setTimeout(resolve, 100));

  await test("GET /health returns 200 status code", async () => {
    const res = await request("/health");
    assert.strictEqual(res.status, 200, "should return 200 status code");
  });

  await test("GET /health returns status field with value 'ok'", async () => {
    const res = await request("/health");
    assert.strictEqual(res.body.status, "ok", "status should be 'ok'");
  });

  await test("GET /health returns uptime field with numeric value", async () => {
    const res = await request("/health");
    assert.strictEqual(typeof res.body.uptime, "number", "uptime should be a number");
  });

  await test("GET /health uptime is a positive number", async () => {
    const res = await request("/health");
    assert.ok(res.body.uptime >= 0, "uptime should be >= 0");
  });

  await test("GET /health Content-Type is application/json", async () => {
    const res = await request("/health");
    assert.ok(
      res.headers["content-type"]?.includes("application/json"),
      "Content-Type should be application/json"
    );
  });

  console.log("\nAll health endpoint tests completed.");
  process.exit(process.exitCode || 0);
}

runTests();
