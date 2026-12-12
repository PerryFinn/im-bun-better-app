import { expect, test } from "bun:test";
import { Elysia } from "elysia";
import { createApiCors } from "../src/cors";

const webOrigin = "http://localhost:3001";
const app = new Elysia().use(createApiCors(webOrigin));

const preflight = (origin: string, method: string) =>
  app.handle(
    new Request("http://localhost:12306/api/todos/1", {
      headers: {
        "Access-Control-Request-Method": method,
        Origin: origin,
      },
      method: "OPTIONS",
    })
  );

for (const method of ["PATCH", "DELETE"]) {
  test(`允许前端跨域发送 ${method} 请求操作待办`, async () => {
    const response = await preflight(webOrigin, method);

    expect(response.ok).toBe(true);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(webOrigin);
    const methods = response.headers.get("Access-Control-Allow-Methods");
    expect(methods?.split(",").map((value) => value.trim())).toContain(method);
  });
}

test("未配置的来源不能跨域操作待办", async () => {
  const response = await preflight("http://localhost:3002", "DELETE");

  expect(response.headers.get("Access-Control-Allow-Origin")).toBeNull();
});
