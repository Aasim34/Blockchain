import { Link } from "react-router-dom";

export default function MovieCard({ movie }) {
  return (
    <Link to={`/movie/${movie._id}`} className="card group hover:border-brand transition-colors">
      <div className="relative aspect-[2/3] overflow-hidden bg-gray-800">
        {movie.posterUrl ? (
          <img
            src={movie.posterUrl}
            alt={movie.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🎬</div>
        )}
        <span className="absolute top-2 left-2 bg-brand text-white text-xs font-semibold px-2 py-0.5 rounded">
          {movie.genre || "Film"}
        </span>
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-white truncate">{movie.title}</h3>
        <p className="text-xs text-gray-400 mt-0.5">{movie.language} · {movie.duration} min</p>
      </div>
    </Link>
  );
}
