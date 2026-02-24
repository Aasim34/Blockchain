import { useEffect, useState } from "react";
import MovieCard from "../components/MovieCard";

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/movies")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setMovies(data);
        else setError(data.error || "Failed to load movies");
      })
      .catch(() => setError("Backend unavailable"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Hero */}
      <section className="mb-10 text-center">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-3">
          Book Movie Tickets{" "}
          <span className="text-brand">On‑Chain</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-xl mx-auto">
          NFT tickets secured on Ethereum Sepolia. No middlemen. Full ownership.
        </p>
      </section>

      <h2 className="text-xl font-bold text-white mb-4">Now Showing</h2>

      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card animate-pulse aspect-[2/3] bg-gray-800" />
          ))}
        </div>
      )}

      {error && (
        <p className="text-red-400 bg-red-900/20 rounded-lg px-4 py-3 text-sm">{error}</p>
      )}

      {!loading && !error && movies.length === 0 && (
        <p className="text-gray-500 text-center py-16">No movies available yet.</p>
      )}

      {!loading && movies.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {movies.map((m) => (
            <MovieCard key={m._id} movie={m} />
          ))}
        </div>
      )}
    </main>
  );
}
