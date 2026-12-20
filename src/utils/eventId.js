export function getEventId() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("event") || "";
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "");
}

export function formatEventTitle(eventId) {
  if (!eventId) return "Wedding Album";
  // Remove the trailing random code if formatted as name-name-code
  const parts = eventId.split("-");
  const cleanParts = parts.length > 2 ? parts.slice(0, -1) : parts;
  return cleanParts
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" & ");
}