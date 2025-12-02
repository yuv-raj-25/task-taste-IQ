import fs from "node:fs";
import { Pool } from "pg";
import "./env";

const runningInsideContainer = fs.existsSync("/.dockerenv");
const configuredHost = process.env.PGHOST?.trim();
const host =
  !runningInsideContainer &&
  (!configuredHost || configuredHost === "postgres")
    ? "localhost"
    : configuredHost || "localhost";

export const pool = new Pool({
  host,
  port: Number(process.env.PGPORT || 5433),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
});


pool.connect()
  .then(client => {
    console.log("✅ Connected to Postgres");
    client.release();
  })
  .catch(err => {
    console.error("❌ Failed to connect to Postgres at startup");
    console.error("Config:", {
      host: process.env.PGHOST,
      port: process.env.PGPORT,
      database: process.env.PGDATABASE,
      user: process.env.PGUSER
    });
    console.error(err);
  });

