// End-to-end funnel check in a real (mobile) browser. Usage: node scripts/e2e.mjs  (starts its own server on :3100)
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SHOTS = process.env.SHOTS_DIR || fs.mkdtempSync(path.join(os.tmpdir(), "gn-shots-"));
const DB = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "gn-e2e-")), "db.json");
const SECRET = "e2e-secret-0123456789";
const BASE = "http://localhost:3100";
const env = { ...process.env, PORT: "3100", LOCAL_DB_FILE: DB, APP_SECRET: SECRET, ADMIN_PASSWORD: "e2e-admin-password", EMAIL_PROVIDER: "console", NEXT_PUBLIC_SITE_URL: BASE, NODE_ENV: "production", ALLOW_LOCAL_DB: "true", MAILERLITE_ACCOUNT_ID: "", MAILERLITE_FORM_ID: "", MAILERLITE_API_KEY: "" };

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3100"], { env, stdio: "pipe" });
let log = ""; server.stdout.on("data", (d) => (log += d)); server.stderr.on("data", (d) => (log += d));
const checks = [];
const ok = (name, cond, extra = "") => { checks.push([cond, name]); console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); };
const sign = (purpose, data, ttl) => { const exp = ttl ? Math.floor(Date.now() / 1000) + ttl : 0; const payload = Buffer.from(JSON.stringify({ p: purpose, d: data, e: exp })).toString("base64url"); return payload + "." + crypto.createHmac("sha256", SECRET).update(payload).digest("base64url"); };
const readDb = () => JSON.parse(fs.readFileSync(DB, "utf8"));

async function waitUp() { for (let i = 0; i < 60; i++) { try { if ((await fetch(BASE)).ok) return; } catch {} await new Promise((r) => setTimeout(r, 500)); } throw new Error("server did not start\n" + log); }

try {
  await waitUp();
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => m.type() === "error" && !/status of 404/.test(m.text()) && errors.push(m.text()));

  // ---- Landing
  await page.goto(BASE + "/?utm_source=tiktok&utm_medium=bio&utm_campaign=launch&utm_content=v1");
  await page.screenshot({ path: `${SHOTS}/01-landing-mobile.png` });
  ok("landing headline", await page.getByRole("heading", { level: 1 }).innerText().then((t) => t.includes("Why Do You Think, Feel, and React the Way You Do?")));
  ok("cookie banner shown", await page.getByRole("dialog").isVisible());
  ok("no analytics before consent", !(await page.evaluate(() => localStorage.getItem("gn_sid"))));
  ok("no events stored before consent", !fs.existsSync(DB) || !(readDb().events || []).length);
  const cta = page.getByRole("link", { name: /discover my temperament/i });
  const box = await cta.boundingBox();
  ok("primary CTA is above the fold on mobile", box && box.y + box.height < page.viewportSize().height, JSON.stringify(box && { y: Math.round(box.y) }));
  await page.getByRole("button", { name: "Accept analytics" }).click();
  await page.waitForTimeout(500);
  ok("session id only after consent", !!(await page.evaluate(() => localStorage.getItem("gn_sid"))));
  await page.screenshot({ path: `${SHOTS}/02-landing-full.png`, fullPage: true });

  // ---- Quiz
  await cta.click(); await page.waitForURL("**/test");
  await page.getByText("Question 1 of 12").waitFor(); ok("Q1 of 12 shown", true);
  const answerPlan = ["B","B","B","B","B","D","D","D","D","A","A","A"]; // 5 boss, 4 chill, 3 vibe → boss + chill blend
  const pick = async (k) => page.getByRole("radio").filter({ hasText: new RegExp("^" + k) }).click();
  await pick("B"); await page.getByText("Question 2 of 12").waitFor();
  await page.screenshot({ path: `${SHOTS}/03-question-mobile.png` });
  await pick("B"); await page.getByText("Question 3 of 12").waitFor();
  await page.getByRole("button", { name: /Back/ }).click(); await page.getByText("Question 2 of 12").waitFor();
  ok("back navigation keeps selected answer", (await page.getByRole("radio", { checked: true }).count()) === 1);
  await page.getByRole("button", { name: /Back/ }).click(); await page.getByText("Question 1 of 12").waitFor();
  ok("Q1 answer still selected after going back", (await page.getByRole("radio", { checked: true }).innerText()).startsWith("B"));
  const pb = await page.getByRole("progressbar").getAttribute("aria-valuenow");
  ok("progress bar exposes value", pb === "1", `valuenow=${pb}`);
  await page.reload(); await page.getByText("Question 1 of 12").waitFor();
  ok("progress survives a reload (session)", (await page.getByRole("radio", { checked: true }).count()) === 1);
  for (let i = 0; i < 12; i++) {
    await page.getByText(`Question ${i + 1} of 12`).waitFor();
    await pick(answerPlan[i]);
    await page.waitForTimeout(400);
  }
  // ---- Preview
  await page.getByText("Your results are in!").waitFor();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${SHOTS}/04-preview-mobile.png`, fullPage: true });
  const prev = (await page.locator("main").innerText());
  const prevL = prev.toLowerCase();
  ok("preview shows blend headline", prev.includes("The Boss Vibe with Chill Vibe tendencies"));
  ok("preview shows strength + growth + chart + disclaimer", prevL.includes("one strength") && prevL.includes("growth area") && prev.includes("5 of 12") && /not a clinical diagnosis/.test(prev));
  await page.getByRole("button", { name: "Get my full report" }).click();

  // ---- Capture
  await page.getByText("Your Personal Temperament Report Is Ready!").waitFor();
  ok("marketing consent unchecked by default", !(await page.getByRole("checkbox").isChecked()));
  await page.screenshot({ path: `${SHOTS}/05-capture-mobile.png`, fullPage: true });
  await page.getByLabel(/Email address/).fill("not-an-email");
  await page.getByRole("button", { name: /Send me my free report/i }).click();
  ok("invalid email blocked with message", await page.getByText("Please enter a valid email address.").isVisible());
  await page.getByLabel("First name (optional)").fill("Anna");
  await page.getByLabel(/Email address/).fill("anna.e2e@example.com");
  await page.getByRole("checkbox").check();
  await page.waitForTimeout(1600);
  await page.getByRole("button", { name: /Send me my free report/i }).click();
  await page.getByText("Your report is ready").waitFor();
  await page.screenshot({ path: `${SHOTS}/06-done-mobile.png` });
  const doneText = await page.locator("main").innerText();
  ok("does not claim email was sent when no provider is configured", !/emailed you/.test(doneText));
  ok("says honestly the confirmation email was not sent (no provider)", /not subscribed yet/.test(doneText));
  const db1 = readDb();
  const lead = db1.leads[0];
  ok("lead stored with result + utm", lead.primary_temperament === "boss" && lead.secondary_temperament === "chill" && lead.utm_source === "tiktok" && lead.utm_campaign === "launch");
  ok("12 responses stored", db1.quiz_responses.length === 12);
  ok("consent pending until DOI", lead.marketing_consent && lead.doi_status === "pending" && !!lead.consent_at);

  // ---- Report
  await page.getByRole("link", { name: "Open my full report" }).click();
  await page.getByRole("heading", { level: 1 }).waitFor();
  ok("report page personalised", (await page.locator("main").innerText()).includes("Hi Anna"));
  const rep = await page.locator("main").innerText();
  ok("report has all sections", ["Your natural strengths", "Your possible blind spots", "confidence", "work and career", "money and financial", "love and relationships", "personal growth", "Three practical actions", "7-day reflection challenge", "Ready to Go Beyond Understanding Yourself?", "DISCOVER YOUR FULL GUIDE".toLowerCase()].every((s) => rep.toLowerCase().includes(s.toLowerCase())));
  ok("report is noindex", (await page.locator('meta[name="robots"]').getAttribute("content"))?.includes("noindex"));
  await page.screenshot({ path: `${SHOTS}/07-report-full.png`, fullPage: true });
  const reportUrl = page.url();
  const bad = await page.goto(reportUrl.slice(0, -3) + "abc");
  ok("wrong report token → 404", bad.status() === 404);
  await page.goto(reportUrl);
  await page.getByRole("link", { name: /discover your full guide/i }).click();
  await page.waitForURL("**/guide");
  ok("guide page honest when no purchase URL", await page.getByText("isn't available to order just yet").first().isVisible());
  await page.screenshot({ path: `${SHOTS}/08-guide.png`, fullPage: true });

  // ---- DOI: button-click only
  const doi = sign("doi", lead.id, 3600);
  await page.goto(`${BASE}/confirm?t=${doi}`);
  ok("opening confirm link alone does NOT confirm", readDb().leads[0].doi_status === "pending");
  await page.getByRole("button", { name: /confirm my subscription/i }).click();
  await page.getByText("You're subscribed").waitFor();
  ok("DOI confirmed after click", readDb().leads[0].doi_status === "confirmed" && !!readDb().leads[0].doi_confirmed_at);
  await page.goto(`${BASE}/confirm?t=garbage`); ok("invalid confirm link rejected", await page.getByText("isn't valid").isVisible());

  // ---- Unsubscribe
  await page.goto(`${BASE}/unsubscribe?t=${sign("unsub", lead.id)}`);
  await page.getByRole("button", { name: "Unsubscribe me" }).click();
  await page.getByText("You've been unsubscribed").waitFor();
  const after = readDb().leads[0];
  ok("unsubscribe is immediate", !!after.unsubscribed_at && after.marketing_consent === false);
  const oneClick = await fetch(`${BASE}/api/unsubscribe?t=${sign("unsub", lead.id)}`, { method: "POST" });
  ok("RFC 8058 one-click POST works", oneClick.ok);

  // ---- Analytics
  const evNames = readDb().events.map((e) => e.name);
  ok("events recorded after consent", ["landing_page_view", "quiz_start", "quiz_question_answered", "quiz_complete", "result_preview_view", "email_form_view", "report_requested", "marketing_consent_given", "report_view", "product_cta_click"].every((n) => evNames.includes(n)), evNames.length + " events");
  ok("no IP / UA stored on events", !JSON.stringify(readDb().events).match(/user-?agent|\d+\.\d+\.\d+\.\d+/i));

  // ---- Admin
  ok("admin requires login", (await fetch(BASE + "/admin")).status === 401);
  const auth = { Authorization: "Basic " + Buffer.from("admin:e2e-admin-password").toString("base64") };
  const adm = await fetch(BASE + "/admin", { headers: auth });
  ok("admin dashboard loads with login", adm.status === 200 && (await adm.text()).includes("funnel dashboard"));
  ok("admin export requires login", (await fetch(BASE + "/api/admin/export?email=anna.e2e@example.com")).status === 401);
  const exp = await fetch(BASE + "/api/admin/export?email=anna.e2e@example.com", { headers: auth });
  ok("admin export works", exp.ok && (await exp.json()).quiz_responses.length === 12);
  ok("cron needs secret in production", (await fetch(BASE + "/api/cron/nurture")).status === 401);

  // ---- Deletion
  await page.goto(`${BASE}/data-request/confirm?t=${sign("delete", lead.id, 3600)}`);
  await page.getByRole("button", { name: /Permanently delete/ }).click();
  await page.getByText("Your data has been deleted").waitFor();
  const dbEnd = readDb();
  ok("deletion removed all rows", ["leads", "reports", "quiz_responses", "consent_log", "email_events"].every((t) => !(dbEnd[t] || []).length));
  const gone = await page.goto(reportUrl); ok("report link dead after deletion", gone.status() === 404);

  // ---- Static assets / SEO
  ok("sitemap", (await fetch(BASE + "/sitemap.xml")).ok); ok("robots", (await (await fetch(BASE + "/robots.txt")).text()).includes("Disallow: /report/"));
  ok("og image", (await fetch(BASE + "/og.png")).ok);
  const hdr = (await fetch(BASE)).headers; ok("HSTS header", !!hdr.get("strict-transport-security"));
  // ---- Desktop landing
  const dctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const dp = await dctx.newPage();
  await dp.goto(BASE); await dp.screenshot({ path: `${SHOTS}/09-landing-desktop.png` });
  ok("no console/page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await browser.close();
} catch (e) { console.error("E2E ERROR", e.message, "\n--- server log ---\n", log.slice(-1500)); checks.push([false, "runtime error"]); }
finally { server.kill(); }
const failed = checks.filter(([c]) => !c);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed. Screenshots: ${SHOTS}`);
process.exit(failed.length ? 1 : 0);
