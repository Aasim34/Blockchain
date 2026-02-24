/**
 * Admin authentication middleware.
 *
 * Expects the request to include an `x-wallet-address` header.
 * The ADMIN_WALLETS env var is a comma-separated list of allowed addresses.
 */
function adminAuth(req, res, next) {
  const wallet = (req.headers["x-wallet-address"] || "").toLowerCase().trim();
  if (!wallet) {
    return res.status(401).json({ error: "x-wallet-address header required" });
  }

  const allowlist = (process.env.ADMIN_WALLETS || "")
    .split(",")
    .map((a) => a.trim().toLowerCase())
    .filter(Boolean);

  if (!allowlist.includes(wallet)) {
    return res.status(403).json({ error: "Wallet not in admin allowlist" });
  }

  req.adminWallet = wallet;
  next();
}

module.exports = adminAuth;
