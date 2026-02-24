import { Link } from "react-router-dom";
import { useWallet } from "../context/WalletContext";

export default function Navbar() {
  const { account, connect, disconnect, connecting } = useWallet();

  const short = (addr) => addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : "";

  return (
    <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="text-brand font-extrabold text-xl tracking-tight">🎬 BlockTix</span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-300">
          <Link to="/" className="hover:text-white transition-colors">Movies</Link>
          {account && (
            <Link to="/dashboard" className="hover:text-white transition-colors">My Tickets</Link>
          )}
          <Link to="/admin" className="hover:text-white transition-colors">Admin</Link>
        </div>

        {/* Wallet button */}
        <div>
          {account ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400 bg-gray-800 px-3 py-1.5 rounded-full font-mono">
                {short(account)}
              </span>
              <button onClick={disconnect} className="btn-secondary text-sm py-1.5 px-3">
                Disconnect
              </button>
            </div>
          ) : (
            <button onClick={connect} disabled={connecting} className="btn-primary">
              {connecting ? "Connecting…" : "Connect Wallet"}
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
