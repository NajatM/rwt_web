
import express from "express";
import bookmarksRouter from "./routes/bookmarks";

const app = express();

app.use(express.json());

app.use("/api/bookmarks", bookmarksRouter);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "RWT Web API is running!"
  });
});

export default app;
