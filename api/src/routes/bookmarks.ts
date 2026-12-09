
import { Router } from "express";
import pool from "../db";

const router = Router();

// Bookmark data type
interface Bookmark {
  id: number;
  title: string;
  url: string;
  tag: string;
  created_at?: Date;
}

// Validate bookmark input
function validateBookmark(title: unknown, url: unknown, tag: unknown) {
  if (
    typeof title !== "string" ||
    title.trim() === "" ||
    typeof url !== "string" ||
    url.trim() === "" ||
    typeof tag !== "string" ||
    tag.trim() === ""
  ) {
    return "Title, URL, and tag must be valid non-empty text";
  }

  try {
    const parsedUrl = new URL(url);

    if (
      (parsedUrl.protocol !== "http:" &&
        parsedUrl.protocol !== "https:") ||
      !parsedUrl.hostname
    ) {
      return "Please provide a valid HTTP or HTTPS URL";
    }
  } catch {
    return "Please provide a valid URL starting with http:// or https://";
  }

  return null;
}

// Get all bookmarks
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM bookmarks ORDER BY id ASC"
    );

    return res.json(result.rows);
  } catch (error) {
    console.error("Error fetching bookmarks:", error);
    return res.status(500).json({
      error: "Failed to fetch bookmarks"
    });
  }
});

// Get one bookmark by ID
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "Invalid bookmark ID"
    });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM bookmarks WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Bookmark not found"
      });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching bookmark:", error);
    return res.status(500).json({
      error: "Failed to fetch bookmark"
    });
  }
});

// Create a bookmark
router.post("/", async (req, res) => {
  const { title, url, tag } = req.body;

  const validationError = validateBookmark(title, url, tag);

  if (validationError) {
    return res.status(400).json({
      error: validationError
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO bookmarks (title, url, tag)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [title.trim(), url.trim(), tag.trim()]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error creating bookmark:", error);
    return res.status(500).json({
      error: "Failed to create bookmark"
    });
  }
});

// Update a bookmark
router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "Invalid bookmark ID"
    });
  }

  const { title, url, tag } = req.body;

  const validationError = validateBookmark(title, url, tag);

  if (validationError) {
    return res.status(400).json({
      error: validationError
    });
  }

  try {
    const result = await pool.query(
      `UPDATE bookmarks
       SET title = $1, url = $2, tag = $3
       WHERE id = $4
       RETURNING *`,
      [title.trim(), url.trim(), tag.trim(), id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Bookmark not found"
      });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    console.error("Error updating bookmark:", error);
    return res.status(500).json({
      error: "Failed to update bookmark"
    });
  }
});

// Delete a bookmark
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "Invalid bookmark ID"
    });
  }

  try {
    const result = await pool.query(
      "DELETE FROM bookmarks WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Bookmark not found"
      });
    }

    return res.status(200).json({
      message: "Bookmark deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting bookmark:", error);
    return res.status(500).json({
      error: "Failed to delete bookmark"
    });
  }
});

export default router;
