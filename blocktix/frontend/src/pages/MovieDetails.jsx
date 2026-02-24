import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ethers } from "ethers";
import { useWallet } from "../context/WalletContext";
import { getContract, generateBookingHash } from "../utils/contract";
import SeatGrid from "../components/SeatGrid";
import SuccessModal from "../components/SuccessModal";

export default function MovieDetails() {
  const { id } = useParams();
  const { account, signer, connect } = useWallet();

  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [selectedShow, setSelectedShow] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [txStatus, setTxStatus] = useState("");
  const [successTicket, setSuccessTicket] = useState(null);
  const [error, setError] = useState("");

  // Fetch movie and shows
  useEffect(() => {
    setLoading(true);
    Promise.all([fetch(`/api/movies/${id}`).then((r) => r.json()), fetch(`/api/shows?movieId=${id}`).then((r) => r.json())])
      .then(([movieData, showsData]) => {
        setMovie(movieData);
        setShows(Array.isArray(showsData) ? showsData : []);
      })
      .catch(() => setError("Failed to load data"))
      .finally(() => setLoading(false));
  }, [id]);

  // Fetch availability when show is selected
  useEffect(() => {
    if (!selectedShow) return;
    setSelectedSeat(null);
    setBookedSeats([]);
    fetch(`/api/shows/${selectedShow._id}/availability`)
      .then((r) => r.json())
      .then((data) => setBookedSeats(data.bookedSeats || []))
      .catch(() => {});
  }, [selectedShow]);

  async function handleBook() {
    if (!account) { connect(); return; }
    if (!selectedSeat || !selectedShow) return;
    setError("");
    setBookingLoading(true);
    setTxStatus("Preparing transaction…");

    try {
      const contract = getContract(signer);
      const ticketPrice = await contract.ticketPrice();

      // Generate a booking hash
      const salt = ethers.randomBytes(32);
      const bookingHash = generateBookingHash(
        movie.title,
        selectedShow.showTime,
        selectedSeat,
        account,
        ticketPrice,
        salt
      );

      setTxStatus("Waiting for MetaMask confirmation…");
      const tx = await contract.bookTicket(
        movie.title,
        selectedShow.showTime,
        selectedSeat,
        bookingHash,
        { value: ticketPrice }
      );

      setTxStatus("Transaction submitted, waiting for confirmation…");
      const receipt = await tx.wait();

      // Parse the TicketBooked event to get tokenId
      const iface = contract.interface;
      let tokenId = null;
      for (const log of receipt.logs) {
        try {
          const parsed = iface.parseLog(log);
          if (parsed && parsed.name === "TicketBooked") {
            tokenId = parsed.args.tokenId.toString();
            break;
          }
        } catch {}
      }

      // Record booking in backend
      await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tokenId,
          movieName: movie.title,
          showTime: selectedShow.showTime,
          seatNumber: selectedSeat,
          buyerAddress: account,
          transactionHash: receipt.hash,
          bookingHash,
          ticketPriceEth: ethers.formatEther(ticketPrice),
        }),
      });

      // Update UI
      setBookedSeats((prev) => [...prev, selectedSeat]);
      setSelectedSeat(null);
      setSuccessTicket({
        movieName: movie.title,
        showTime: selectedShow.showTime,
        seatNumber: selectedSeat,
        tokenId,
        txHash: receipt.hash,
      });
    } catch (err) {
      setError(err.reason || err.message || "Transaction failed");
    } finally {
      setBookingLoading(false);
      setTxStatus("");
    }
  }

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-gray-400">Loading…</div>;
  }

  if (!movie) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-red-400">Movie not found.</div>;
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Movie header */}
      <div className="flex flex-col sm:flex-row gap-6 mb-8">
        {movie.posterUrl && (
          <img src={movie.posterUrl} alt={movie.title} className="w-32 sm:w-48 rounded-xl object-cover shrink-0 self-start" />
        )}
        <div>
          <h1 className="text-3xl font-extrabold text-white">{movie.title}</h1>
          <p className="text-gray-400 text-sm mt-1">{movie.genre} · {movie.language} · {movie.duration} min</p>
          {movie.description && <p className="text-gray-300 mt-3 text-sm max-w-xl">{movie.description}</p>}
        </div>
      </div>

      {/* Show selector */}
      <section className="mb-8">
        <h2 className="text-lg font-bold text-white mb-3">Select a Show</h2>
        {shows.length === 0 ? (
          <p className="text-gray-500 text-sm">No shows available for this movie.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {shows.map((show) => (
              <button
                key={show._id}
                onClick={() => setSelectedShow(show)}
                className={[
                  "px-4 py-2 rounded-lg border text-sm font-medium transition-all",
                  selectedShow?._id === show._id
                    ? "bg-brand border-brand text-white"
                    : "bg-gray-800 border-gray-700 text-gray-300 hover:border-brand hover:text-white",
                ].join(" ")}
              >
                <span>{show.showTime}</span>
                <span className="ml-2 text-xs opacity-70">{show.ticketPrice} ETH</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Seat grid */}
      {selectedShow && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-white mb-4">Select a Seat</h2>
          <div className="card p-4 sm:p-6">
            <SeatGrid
              bookedSeats={bookedSeats}
              selectedSeat={selectedSeat}
              onSelect={(seat) => setSelectedSeat(seat === selectedSeat ? null : seat)}
            />
          </div>
        </section>
      )}

      {/* Booking action */}
      {selectedSeat && selectedShow && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 px-4 py-4 flex items-center justify-between z-40">
          <div>
            <p className="text-white font-semibold">{movie.title} · {selectedSeat}</p>
            <p className="text-gray-400 text-sm">{selectedShow.showTime} · {selectedShow.ticketPrice} ETH</p>
          </div>
          <button onClick={handleBook} disabled={bookingLoading} className="btn-primary">
            {bookingLoading ? txStatus || "Processing…" : "Book Ticket"}
          </button>
        </div>
      )}

      {error && (
        <p className="text-red-400 bg-red-900/20 rounded-lg px-4 py-3 text-sm mb-4">{error}</p>
      )}

      <SuccessModal ticket={successTicket} onClose={() => setSuccessTicket(null)} />
    </main>
  );
}
