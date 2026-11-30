import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { once } from "node:events";
import { after, before, test } from "node:test";
import assert from "node:assert/strict";

const freePort = async () => {
  const server = createServer();
  server.listen(0, "localhost");
  await once(server, "listening");
  const { port } = server.address();
  server.close();
  await once(server, "close");
  return port;
};

let child;
let base;
let frameBase;

before(async () => {
  const port = await freePort();
  const framePort = await freePort();
  base = `http://localhost:${port}`;
  frameBase = `http://localhost:${framePort}`;
  child = spawn("node", ["server.js"], {
    env: { ...process.env, BROWSER_LAB_PORT: String(port), BROWSER_FRAME_PORT: String(framePort) },
    stdio: ["ignore", "pipe", "inherit"],
  });
  // Сервер печатает по строке на каждый порт, ждём обе.
  let output = "";
  for await (const chunk of child.stdout) {
    output += chunk;
    if (output.split("\n").filter(Boolean).length >= 2) break;
  }
});

after(async () => {
  child.kill("SIGTERM");
  await once(child, "exit");
});

test("главная страница отдаёт каталог", async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /text\/html/);
  assert.match(await res.text(), /<html/);
});

test("статические ресурсы из public", async () => {
  const css = await fetch(`${base}/styles.css`);
  assert.equal(css.status, 200);
  assert.match(css.headers.get("content-type"), /text\/css/);
  const svg = await fetch(`${base}/logo.svg`);
  assert.equal(svg.status, 200);
  assert.match(svg.headers.get("content-type"), /image\/svg\+xml/);
});

test("учебный API отдаёт три услуги", async () => {
  const res = await fetch(`${base}/api/services`);
  assert.equal(res.status, 200);
  const services = await res.json();
  assert.equal(services.length, 3);
});

test("второй источник для iframe отвечает", async () => {
  const res = await fetch(`${frameBase}/frame`);
  assert.equal(res.status, 200);
});

test("несуществующий файл даёт 404, выход из public запрещён", async () => {
  assert.equal((await fetch(`${base}/no-such-file.js`)).status, 404);
  assert.equal((await fetch(`${base}/..%2Fserver.js`)).status, 403);
});
