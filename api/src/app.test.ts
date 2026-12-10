
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "./app";

describe("RWT Web API", () => {
  it("GET / should return API running message", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(
      "RWT Web API is running!"
    );
  });

  it("GET /api/bookmarks should return an array", async () => {
    const response = await request(app).get("/api/bookmarks");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it("GET /api/bookmarks/invalid should return 400", async () => {
    const response = await request(app).get(
      "/api/bookmarks/invalid"
    );

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid bookmark ID");
  });

  it("POST should reject empty bookmark data", async () => {
    const response = await request(app)
      .post("/api/bookmarks")
      .send({
        title: "",
        url: "",
        note: "",
        tags: []
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBeDefined();
  });

  it("POST should reject an invalid URL", async () => {
    const response = await request(app)
      .post("/api/bookmarks")
      .send({
        title: "Invalid link",
        url: "not-a-valid-url",
        note: "Testing invalid URL",
        tags: ["Testing"]
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBeDefined();
  });

  it("PUT should reject invalid bookmark ID", async () => {
    const response = await request(app)
      .put("/api/bookmarks/abc")
      .send({
        title: "Test",
        url: "https://example.com",
        note: "Testing",
        tags: ["Testing"]
      });

    expect(response.status).toBe(400);
  });

  it("DELETE should reject invalid bookmark ID", async () => {
    const response = await request(app).delete(
      "/api/bookmarks/abc"
    );

    expect(response.status).toBe(400);
  });

  it("should complete the full bookmark CRUD flow", async () => {
    // 1. Create a bookmark
    const created = await request(app)
      .post("/api/bookmarks")
      .send({
        title: "CRUD Test",
        url: "https://example.com",
        note: "My first test note",
        tags: ["Testing", "Development"]
      });

    expect(created.status).toBe(201);
    expect(created.body.note).toBe("My first test note");
    expect(created.body.tags).toEqual([
      "Testing",
      "Development"
    ]);

    const id = created.body.id;

    // 2. Get the bookmark
    const fetched = await request(app).get(
      `/api/bookmarks/${id}`
    );

    expect(fetched.status).toBe(200);
    expect(fetched.body.title).toBe("CRUD Test");
    expect(fetched.body.note).toBe("My first test note");
    expect(fetched.body.tags).toEqual([
      "Testing",
      "Development"
    ]);

    // 3. Update the bookmark
    const updated = await request(app)
      .put(`/api/bookmarks/${id}`)
      .send({
        title: "Updated CRUD Test",
        url: "https://example.com",
        note: "Updated test note",
        tags: ["Updated", "Learning"]
      });

    expect(updated.status).toBe(200);
    expect(updated.body.title).toBe("Updated CRUD Test");
    expect(updated.body.note).toBe("Updated test note");
    expect(updated.body.tags).toEqual([
      "Updated",
      "Learning"
    ]);

    // 4. Delete the bookmark
    const deleted = await request(app).delete(
      `/api/bookmarks/${id}`
    );

    expect(deleted.status).toBe(200);

    // 5. Confirm it no longer exists
    const missing = await request(app).get(
      `/api/bookmarks/${id}`
    );

    expect(missing.status).toBe(404);
  });
});
