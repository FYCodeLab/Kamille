// Netlify Function: Kamille generation result.
// The page polls this while the background worker (chat-background) calls
// OpenRouter. Returns {status:"pending"} until the worker writes the final
// result to Netlify Blobs, then returns it once and deletes it.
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

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Méthode non autorisée." });
  let input;
  try { input = JSON.parse(event.body || "{}"); } catch { return json(400, { error: "Requête invalide." }); }
  const check = checkPassword(input.password);
  if (!check.ok) return json(check.status, { error: check.error });
  const jobId = typeof input.jobId === "string" ? input.jobId : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(jobId)) {
    return json(400, { error: "Tâche invalide." });
  }
  let data;
  try {
    // No strong-consistency option: it is not available in this runtime and
    // made every read throw. Eventual consistency is fine here, the page
    // polls again 1.5 seconds later.
    data = await jobsStore(event).get(jobId, { type: "json" });
  } catch (e) {
    console.error("Blobs get failed:", e);
    return json(500, { error: "Lecture du résultat impossible. (" + (e && e.message ? e.message : e) + ")" });
  }
  // Missing or still pending: the worker has not finished (or the write is
  // not visible yet). The page keeps polling, with its own time limit.
  if (!data || data.status === "pending") return json(200, { status: "pending" });
  try { await jobsStore(event).delete(jobId); } catch (_) {}
  return json(200, data);
};
