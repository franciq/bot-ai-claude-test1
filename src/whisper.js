// /msg Bot napisz /tpaccept  ->  bot wpisuje na czacie "/tpaccept"
// Tylko właściciel, bo wiadomość może być komendą wykonywaną z uprawnieniami bota.
const RE = /^(napisz|powiedz|wpisz|say)\s+(.+)$/i;

function handleOwnerWhisper(username, message, config, say) {
  if (String(username).toLowerCase() !== String(config.ownerUsername || "").toLowerCase()) return false;
  const m = RE.exec(String(message).trim());
  if (!m) return false;
  say(m[2].slice(0, 250));
  return true;
}

module.exports = { handleOwnerWhisper };
