import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { useWallet } from "../context/WalletContext";
import { getContract } from "../utils/contract";

export default function Dashboard() {
  const { account, signer, provider, connect } = useWallet();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [transferState, setTransferState] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    if (!account || !provider) return;
    loadTickets();
  }, [account, provider]);

  async function loadTickets() {
    setLoading(true);
    setError("");
    try {
      const contract = getContract(provider);
      const tokenIds = await contract.getTokensByOwner(account);
      const ticketData = await Promise.all(
        tokenIds.map(async (id) => {
          const data = await contract.getTicket(id);
          return {
            tokenId: id.toString(),
            movieName: data.movieName,
            showTime: data.showTime,
            seatNumber: data.seatNumber,
          };
        })
      );
      setTickets(ticketData);
    } catch (err) {
      setError(err.message || "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }

  async function handleTransfer(tokenId, toAddress) {
    if (!ethers.isAddress(toAddress)) {
      setTransferState((prev) => ({ ...prev, [tokenId]: { error: "Invalid address" } }));
      return;
    }
    setTransferState((prev) => ({ ...prev, [tokenId]: { loading: true } }));
    try {
      const contract = getContract(signer);
      const tx = await contract["safeTransferFrom(address,address,uint256)"](
        account,
        toAddress,
        BigInt(tokenId)
      );
      await tx.wait();
      setTickets((prev) => prev.filter((t) => t.tokenId !== tokenId));
      setTransferState((prev) => ({ ...prev, [tokenId]: { success: true } }));
    } catch (err) {
      setTransferState((prev) => ({
        ...prev,
        [tokenId]: { error: err.reason || err.message },
      }));
    }
  }

  if (!account) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-400 text-lg mb-4">Connect your wallet to view your tickets.</p>
        <button onClick={connect} className="btn-primary">Connect Wallet</button>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">My Tickets</h1>
        <button onClick={loadTickets} disabled={loading} className="btn-secondary text-sm">
          {loading ? "Loading…" : "↺ Refresh"}
        </button>
      </div>
      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
      {!loading && tickets.length === 0 && (
        <p className="text-gray-500 text-center py-16">No tickets found. Book your first movie!</p>
      )}
      <div className="space-y-4">
        {tickets.map((ticket) => (
          <TicketCard
            key={ticket.tokenId}
            ticket={ticket}
            state={transferState[ticket.tokenId] || {}}
            onTransfer={(to) => handleTransfer(ticket.tokenId, to)}
          />
        ))}
      </div>
    </main>
  );
}

function TicketCard({ ticket, state, onTransfer }) {
  const [to, setTo] = useState("");

  return (
    <div className="card p-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <span className="bg-brand text-white text-xs font-bold px-2 py-0.5 rounded">
            NFT #{ticket.tokenId}
          </span>
          <h3 className="text-white font-bold text-lg mt-1">{ticket.movieName}</h3>
          <p className="text-gray-400 text-sm">
            {ticket.showTime} · Seat <strong className="text-white">{ticket.seatNumber}</strong>
          </p>
        </div>
        <div className="flex flex-col gap-2 min-w-[220px]">
          {state.success ? (
            <span className="text-green-400 text-sm">✓ Transferred!</span>
          ) : (
            <>
              <input
                type="text"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="Transfer to 0x…"
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand"
              />
              <button
                onClick={() => onTransfer(to)}
                disabled={state.loading || !to}
                className="btn-secondary text-sm py-1.5"
              >
                {state.loading ? "Transferring…" : "Transfer NFT"}
              </button>
              {state.error && <p className="text-red-400 text-xs">{state.error}</p>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
