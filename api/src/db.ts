import dotenv from "dotenv";
dotenv.config({ path: "../.env" });
import { Pool } from "pg";

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "rwt_web"
});

export default pool;

export async function testConnection() {
  try {
    const result = await pool.query("SELECT NOW()");
    console.log(
      "Database connected successfully:",
      result.rows[0]
    );
  } catch (error) {
    console.error("Database connection failed:", error);
  }
}