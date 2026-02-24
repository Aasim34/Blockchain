export default function SuccessModal({ ticket, onClose }) {
  if (!ticket) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="card max-w-sm w-full mx-4 p-6 text-center animate-[fadeInUp_0.3s_ease]">
        {/* Checkmark */}
        <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h2 className="text-xl font-bold text-white mb-1">Booking Confirmed!</h2>
        <p className="text-sm text-gray-400 mb-5">Your NFT ticket has been minted on-chain.</p>

        <div className="bg-gray-800 rounded-lg p-4 text-left space-y-2 text-sm mb-5">
          <Row label="Movie" value={ticket.movieName} />
          <Row label="Show" value={ticket.showTime} />
          <Row label="Seat" value={ticket.seatNumber} />
          <Row label="Token ID" value={`#${ticket.tokenId}`} />
          {ticket.txHash && (
            <Row
              label="Tx"
              value={
                <a
                  href={`https://sepolia.etherscan.io/tx/${ticket.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand hover:underline font-mono text-xs break-all"
                >
                  {ticket.txHash.slice(0, 18)}…
                </a>
              }
            />
          )}
        </div>

        <button onClick={onClose} className="btn-primary w-full">
          Done
        </button>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-gray-400 shrink-0">{label}</span>
      <span className="text-white font-medium text-right">{value}</span>
    </div>
  );
}
