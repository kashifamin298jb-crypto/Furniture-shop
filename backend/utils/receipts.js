const { createHash } = require("node:crypto");
const trackingHash = token => createHash("sha256").update(token).digest("hex");

function guestFilter(tokens) {
  if (!Array.isArray(tokens) || !tokens.length || tokens.length > 20 ||
      !tokens.every(t => typeof t === "string" && /^[a-f0-9]{64}$/.test(t))) return null;
  return { user: null, trackingHash: { $in: tokens.map(trackingHash) } };
}

module.exports = { trackingHash, guestFilter };
