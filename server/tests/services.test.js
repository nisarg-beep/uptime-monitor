import request from "supertest";
import app from "../src/app.js";
import { connect, clearAndClose } from "./db.js";

beforeAll(connect);
afterAll(clearAndClose);

describe("services API", () => {
  it("creates a service with defaults", async () => {
    const res = await request(app)
      .post("/api/services")
      .send({ name: "A", url: "https://example.com" });
    expect(res.status).toBe(201);
    expect(res.body.intervalSeconds).toBe(60);
    expect(res.body.status).toBe("unknown");
  });

  it("rejects a bad url", async () => {
    const res = await request(app)
      .post("/api/services")
      .send({ name: "A", url: "not-a-url" });
    expect(res.status).toBe(400);
  });
});