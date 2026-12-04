const { getFallbackIntent, INJECTION_PATTERN } = require("./intent");

const SEARCH_INTENTS = new Set([
  "SEARCH_TURFS", "PRICE_QUERY", "CHECK_AVAILABILITY", "RECOMMENDATION", "TURF_DETAILS",
]);

// History provides search constraints only; it never grants account access or authority.
function resolveConversation(message, history = []) {
  const current = getFallbackIntent(message);
  if (INJECTION_PATTERN.test(message)) return { message, result: current };
  const previousMessages = history.filter((entry) => entry.role === "user").slice(-3);
  let previous;
  for (const entry of previousMessages) {
    if (INJECTION_PATTERN.test(entry.text)) continue;
    const resolved = resolveConversation(entry.text, previous ? [
      { role: "user", text: previous.message },
    ] : []);
    if (SEARCH_INTENTS.has(resolved.result.intent)) previous = resolved;
    else previous = undefined;
  }
  const refinement = /^(?:(?:and|also|only|instead|what about|how about)\s+)?(?:today|tomorrow|\d{4}-\d{2}-\d{2}|under\b|below\b|within\b|up to\b|in\b|near\b|around\b|at\b|morning\b|afternoon\b|evening\b|tonight\b)/i.test(message.trim());
  const reference = /\b(?:same|those|these|there)\b/i.test(message);
  if (!previous || (!refinement && !reference && current.intent !== "CHECK_AVAILABILITY")) {
    return { message, result: current };
  }
  const entities = { ...previous.result.entities, ...current.entities };
  const intent = current.intent === "CHECK_AVAILABILITY" || entities.date
    ? "CHECK_AVAILABILITY"
    : SEARCH_INTENTS.has(current.intent) ? current.intent : previous.result.intent;
  return {
    message: `${previous.message} ${message}`.slice(-1500),
    result: { ...current, intent, entities },
  };
}

module.exports = { resolveConversation };
