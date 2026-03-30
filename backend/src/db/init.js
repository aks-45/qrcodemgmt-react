import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { pool } from "./pool.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const schemaPath = path.resolve(__dirname, "../../../database/schema.sql");

async function initDb() {
  const sql = fs.readFileSync(schemaPath, "utf-8");
  try {
    await pool.query(sql);
    console.log("Database schema initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize database schema:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

initDb();
