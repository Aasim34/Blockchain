import { useState, useEffect } from "react";
import { useWallet } from "../context/WalletContext";

const API = "/api/admin";

export default function Admin() {
  const { account, connect } = useWallet();
  const [activeTab, setActiveTab] = useState("movies");

  if (!account) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-400 text-lg mb-4">Connect your admin wallet to manage the platform.</p>
        <button onClick={connect} className="btn-primary">Connect Wallet</button>
      </main>
    );
  }

  const headers = () => ({
    "Content-Type": "application/json",
    "x-wallet-address": account,
  });

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">Admin Dashboard</h1>
      <div className="flex gap-2 mb-6 border-b border-gray-800 pb-2">
        {["movies", "shows", "stats", "logs"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={[
              "px-4 py-1.5 rounded-t text-sm font-medium capitalize transition-colors",
              activeTab === tab ? "bg-brand text-white" : "text-gray-400 hover:text-white",
            ].join(" ")}
          >
            {tab}
          </button>
        ))}
      </div>
      {activeTab === "movies" && <MoviesTab headers={headers} />}
      {activeTab === "shows" && <ShowsTab headers={headers} />}
      {activeTab === "stats" && <StatsTab headers={headers} />}
      {activeTab === "logs" && <LogsTab headers={headers} />}
    </main>
  );
}

function MoviesTab({ headers }) {
  const [movies, setMovies] = useState([]);
  const [form, setForm] = useState({ title: "", genre: "", language: "English", duration: 120, posterUrl: "", description: "" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/movies").then((r) => r.json()).then((d) => Array.isArray(d) && setMovies(d));
  }, []);

  async function addMovie(e) {
    e.preventDefault();
    setMsg("");
    try {
      const res = await fetch(`${API}/movies`, { method: "POST", headers: headers(), body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) return setMsg(data.error || "Error");
      setMovies((prev) => [data, ...prev]);
      setMsg("Movie added!");
      setForm({ title: "", genre: "", language: "English", duration: 120, posterUrl: "", description: "" });
    } catch { setMsg("Network error"); }
  }

  async function deleteMovie(id) {
    await fetch(`${API}/movies/${id}`, { method: "DELETE", headers: headers() });
    setMovies((prev) => prev.filter((m) => m._id !== id));
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addMovie} className="card p-5 space-y-3">
        <h2 className="text-lg font-semibold text-white">Add Movie</h2>
        <Input label="Title *" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Genre" value={form.genre} onChange={(v) => setForm({ ...form, genre: v })} />
          <Input label="Language" value={form.language} onChange={(v) => setForm({ ...form, language: v })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Duration (min)" type="number" value={form.duration} onChange={(v) => setForm({ ...form, duration: Number(v) })} />
          <Input label="Poster URL" value={form.posterUrl} onChange={(v) => setForm({ ...form, posterUrl: v })} />
        </div>
        <Input label="Description" value={form.description} onChange={(v) => setForm({ ...form, description: v })} />
        {msg && <p className="text-sm text-green-400">{msg}</p>}
        <button type="submit" className="btn-primary">Add Movie</button>
      </form>
      <div className="space-y-2">
        {movies.map((m) => (
          <div key={m._id} className="card px-4 py-3 flex items-center justify-between">
            <span className="text-white font-medium">{m.title}</span>
            <button onClick={() => deleteMovie(m._id)} className="text-xs text-red-400 hover:text-red-300">Remove</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ShowsTab({ headers }) {
  const [movies, setMovies] = useState([]);
  const [shows, setShows] = useState([]);
  const [form, setForm] = useState({ movie: "", showTime: "", venue: "Main Auditorium", ticketPrice: "0.01" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/movies").then((r) => r.json()).then((d) => Array.isArray(d) && setMovies(d));
    fetch("/api/shows").then((r) => r.json()).then((d) => Array.isArray(d) && setShows(d));
  }, []);

  async function addShow(e) {
    e.preventDefault();
    setMsg("");
    try {
      const res = await fetch(`${API}/shows`, { method: "POST", headers: headers(), body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) return setMsg(data.error || "Error");
      setShows((prev) => [data, ...prev]);
      setMsg("Show added!");
    } catch { setMsg("Network error"); }
  }

  async function deleteShow(id) {
    await fetch(`${API}/shows/${id}`, { method: "DELETE", headers: headers() });
    setShows((prev) => prev.filter((s) => s._id !== id));
  }

  async function updatePrice(id, price) {
    const res = await fetch(`${API}/shows/${id}/price`, { method: "PATCH", headers: headers(), body: JSON.stringify({ ticketPrice: price }) });
    if (res.ok) {
      const data = await res.json();
      setShows((prev) => prev.map((s) => (s._id === id ? data : s)));
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addShow} className="card p-5 space-y-3">
        <h2 className="text-lg font-semibold text-white">Add Show</h2>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Movie *</label>
          <select
            value={form.movie}
            onChange={(e) => setForm({ ...form, movie: e.target.value })}
            required
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand"
          >
            <option value="">Select a movie…</option>
            {movies.map((m) => <option key={m._id} value={m._id}>{m.title}</option>)}
          </select>
        </div>
        <Input label="Show Time (e.g. 2025-06-01 18:00) *" value={form.showTime} onChange={(v) => setForm({ ...form, showTime: v })} required />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Venue" value={form.venue} onChange={(v) => setForm({ ...form, venue: v })} />
          <Input label="Ticket Price (ETH) *" value={form.ticketPrice} onChange={(v) => setForm({ ...form, ticketPrice: v })} required />
        </div>
        {msg && <p className="text-sm text-green-400">{msg}</p>}
        <button type="submit" className="btn-primary">Add Show</button>
      </form>
      <div className="space-y-2">
        {shows.map((s) => (
          <ShowRow key={s._id} show={s} onDelete={deleteShow} onUpdatePrice={updatePrice} />
        ))}
      </div>
    </div>
  );
}

function ShowRow({ show, onDelete, onUpdatePrice }) {
  const [price, setPrice] = useState(show.ticketPrice);
  return (
    <div className="card px-4 py-3 flex items-center justify-between gap-3">
      <div>
        <span className="text-white font-medium">{show.movie?.title ?? "–"}</span>
        <span className="text-gray-400 text-sm ml-2">{show.showTime}</span>
      </div>
      <div className="flex items-center gap-2">
        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-20 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white"
        />
        <button onClick={() => onUpdatePrice(show._id, price)} className="text-xs text-brand hover:text-brand-dark">Set Price</button>
        <button onClick={() => onDelete(show._id)} className="text-xs text-red-400 hover:text-red-300">Remove</button>
      </div>
    </div>
  );
}

function StatsTab({ headers }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/stats`, { headers: headers() })
      .then((r) => r.json())
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-gray-400">Loading…</p>;
  if (!stats || stats.error) return <p className="text-red-400">Failed to load stats. Check admin wallet.</p>;

  return (
    <div className="grid grid-cols-3 gap-4">
      <StatCard label="Movies" value={stats.totalMovies} />
      <StatCard label="Shows" value={stats.totalShows} />
      <StatCard label="Bookings" value={stats.totalBookings} />
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="card p-6 text-center">
      <p className="text-4xl font-extrabold text-brand">{value}</p>
      <p className="text-gray-400 text-sm mt-1">{label}</p>
    </div>
  );
}

function LogsTab({ headers }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchLogs() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/logs`, { headers: headers() });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "Error");
      setLogs(data);
    } catch { setError("Network error"); }
    finally { setLoading(false); }
  }

  return (
    <div className="space-y-4">
      <button onClick={fetchLogs} disabled={loading} className="btn-primary">
        {loading ? "Loading…" : "Load On-Chain Events"}
      </button>
      {error && <p className="text-red-400 text-sm">{error}</p>}
      {logs.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-gray-400 text-xs border-b border-gray-800">
              <tr>
                <th className="py-2 pr-4">Token</th>
                <th className="py-2 pr-4">Buyer</th>
                <th className="py-2 pr-4">Movie</th>
                <th className="py-2 pr-4">Seat</th>
                <th className="py-2">Block</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, i) => (
                <tr key={i} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                  <td className="py-2 pr-4 text-brand font-mono">#{log.tokenId}</td>
                  <td className="py-2 pr-4 font-mono text-xs text-gray-300">{log.buyer.slice(0, 10)}…</td>
                  <td className="py-2 pr-4 text-white">{log.movieName}</td>
                  <td className="py-2 pr-4">{log.seatNumber}</td>
                  <td className="py-2 text-gray-400">{log.blockNumber}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Input({ label, value, onChange, type = "text", required }) {
  return (
    <div>
      <label className="text-xs text-gray-400 mb-1 block">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand"
      />
    </div>
  );
}
