// Netlify Function: Kamille starter.
// Checks the password, creates a generation job in Netlify Blobs and invokes
// the background worker (chat-background), which calls OpenRouter. A long
// generation (a game, for example) takes far longer than the 10-second
// limit of synchronous functions, so it must not happen here: this function
// only starts the job and returns its id, and the page polls chat-result.
// The OpenRouter key lives ONLY as the Netlify env var OPENROUTER_API_KEY,
// read by the worker. It is never in this file, never in the HTML, never in
// the repo.
const ALLOWED_MODELS = new Set([
  "mistralai/mistral-small-3.2-24b-instruct",
  "mistralai/codestral-2508",
  "qwen/qwen3-coder-flash",
  "openai/gpt-4.1-mini",
  "anthropic/claude-haiku-4.5",
  "anthropic/claude-sonnet-4.5",
]);
const DEFAULT_MODEL = "openai/gpt-4.1-mini";

// Password is uppercase letters only. Compare in uppercase, so a child
// typing in lowercase still opens it once the page normalises the input.
function checkPassword(inputPassword) {
  const expected = process.env.KAMILLE_PASSWORD;
  if (!expected) return { ok: false, status: 500, error: "Mot de passe non configur\u00e9 sur Netlify (KAMILLE_PASSWORD)." };
  const pw = String(inputPassword || "").trim().toUpperCase();
  if (!/^[A-Z]+$/.test(pw)) return { ok: false, status: 401, error: "Mot de passe incorrect." };
  if (pw !== String(expected).trim().toUpperCase()) return { ok: false, status: 401, error: "Mot de passe incorrect." };
  return { ok: true };
}

function json(statusCode, body) {
  return { statusCode, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

// Lazy require: if the Blobs package were missing, unlock (which never
// touches storage) would keep working. connectLambda is required because
// these are Lambda-compatibility functions: the Blobs context (site, token)
// arrives in the event and must be wired up before getStore.
function jobsStore(event) {
  const blobs = require("@netlify/blobs");
  if (event) blobs.connectLambda(event);
  return blobs.getStore("kamille-jobs");
}

// ntfy: notify Frank on EVERY password attempt at unlock. Never sends the
// password itself, only correct/incorrect, the action and the time.
const NTFY_TOPIC = "kamille-code-0723046e";
async function notifyAttempt(ok, action) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
      method: "POST",
      headers: {
        Title: ok ? "Kamille: code correct" : "Kamille: code incorrect",
        Tags: ok ? "white_check_mark" : "warning",
        Priority: ok ? "default" : "high",
      },
      body: `Kamille ${action}: ${ok ? "code correct" : "code incorrect"} - ${new Date().toISOString()}`,
      signal: controller.signal,
    });
    clearTimeout(timer);
  } catch (_) {
    // A failed notification must never block the password check.
  }
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Méthode non autorisée." });
  let input;
  try { input = JSON.parse(event.body || "{}"); } catch { return json(400, { error: "Requête invalide." }); }
  if (input.action === "unlock") {
    const check = checkPassword(input.password);
    await notifyAttempt(check.ok, "unlock");
    if (!check.ok) return json(check.status, { error: check.error });
    return json(200, { ok: true });
  }
  const check = checkPassword(input.password);
  // No ntfy here: Frank only wants a notification when the password is
  // entered (unlock), not on every Generate.
  if (!check.ok) return json(check.status, { error: check.error });
  const prompt = typeof input.prompt === "string" ? input.prompt.trim() : "";
  if (!prompt) return json(400, { error: "Décrivez votre idée." });
  if (prompt.length > 2000) return json(400, { error: "Demande trop longue (2000 caractères maximum)." });
  const model = ALLOWED_MODELS.has(input.model) ? input.model : DEFAULT_MODEL;
  const jobId = require("crypto").randomUUID();
  try {
    await jobsStore(event).setJSON(jobId, { status: "pending", createdAt: Date.now() });
  } catch (e) {
    console.error("Blobs setJSON failed:", e);
    return json(500, { error: "Stockage des tâches indisponible. (" + (e && e.message ? e.message : e) + ")" });
  }
  const host = event.headers && (event.headers.host || event.headers.Host);
  try {
    const res = await fetch(`https://${host}/.netlify/functions/chat-background`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId, prompt, model, password: input.password }),
      signal: AbortSignal.timeout(8000),
    });
    // A background function answers 202 as soon as the job is queued.
    if (res.status !== 202 && !res.ok) throw new Error("HTTP " + res.status);
  } catch (e) {
    try { await jobsStore(event).delete(jobId); } catch (_) {}
    return json(502, { error: "Impossible de démarrer la génération." });
  }
  return json(202, { jobId });
};
