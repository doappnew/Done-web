// Usage : ADMIN_EMAIL=vous@exemple.com NEW_PASSWORD='…' DATABASE_URL=… node scripts/reset-admin-password.mjs
import pg from "pg";
import { randomBytes, scryptSync } from "node:crypto";
const { ADMIN_EMAIL: email, NEW_PASSWORD: pw, DATABASE_URL: url } = process.env;
if (!email || !pw || !url || pw.length < 12) { console.error("Définissez ADMIN_EMAIL, NEW_PASSWORD (12+ caractères) et DATABASE_URL."); process.exit(1); }
const salt = randomBytes(16);
const hash = `scrypt$${salt.toString("base64")}$${scryptSync(pw, salt, 64).toString("base64")}`;
const c = new pg.Client({ connectionString: url, ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined });
await c.connect();
const r = await c.query("INSERT INTO admin_users(email,password_hash) VALUES ($1,$2) ON CONFLICT (email) DO UPDATE SET password_hash=$2 RETURNING id", [email.toLowerCase(), hash]);
await c.query("DELETE FROM admin_sessions WHERE user_id=$1", [r.rows[0].id]);
console.log("Mot de passe mis à jour pour", email); await c.end();
