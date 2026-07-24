import nodemailer from "nodemailer";
import { readFileSync } from "fs";

// Loads .env exactly the way the /api/contact route does and verifies that the
// SMTP server accepts the configured credentials. Run: node smtp-test.mjs
const envText = readFileSync("./.env", "utf8");
for (const line of envText.split("\n")) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
  if (m) process.env[m[1]] = m[2];
}

const host = process.env.SMTP_SERVER;
const port = parseInt(process.env.SMTP_PORT ?? "", 10);
const user = process.env.EMAIL_ADDRESS;
const pass = process.env.EMAIL_PASSWORD;
const encryption = process.env.SMTP_ENCRYPTION?.toUpperCase();
const secure = port === 465;
const rejectUnauthorized =
  process.env.SMTP_TLS_REJECT_UNAUTHORIZED?.toLowerCase() !== "false";

console.log(`Testing ${host}:${port} secure=${secure} rejectUnauthorized=${rejectUnauthorized} (user=${user})`);

const transporter = nodemailer.createTransport({
  host,
  port,
  secure,
  auth: { user, pass },
  requireTLS: encryption === "STARTTLS" || encryption === "SSL/TLS",
  tls: { rejectUnauthorized },
  connectionTimeout: 8000,
  greetingTimeout: 8000,
  socketTimeout: 10000,
});

try {
  await transporter.verify();
  console.log(">>> SUCCESS: credentials accepted. The contact form can send email.");
} catch (e) {
  console.log("FAIL:", (e.message || String(e)).split("\n")[0]);
  console.log("(535 = wrong password/username; EHOSTUNREACH/timeout = wrong host/port.)");
  process.exitCode = 1;
} finally {
  transporter.close();
}
