import { useMemo } from "react";

const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
const SEATS_PER_ROW = 20;

/**
 * SeatGrid – 10 rows × 20 seats
 * Props:
 *   bookedSeats  : string[]  — e.g. ["A1", "B5"]
 *   selectedSeat : string | null
 *   onSelect     : (seatId: string) => void
 */
export default function SeatGrid({ bookedSeats = [], selectedSeat, onSelect }) {
  const bookedSet = useMemo(() => new Set(bookedSeats), [bookedSeats]);

  return (
    <div className="overflow-x-auto">
      {/* Screen */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-2/3 h-2 bg-gradient-to-r from-transparent via-brand to-transparent rounded-full mb-1" />
        <span className="text-xs text-gray-500 tracking-widest uppercase">Screen</span>
      </div>

      {/* Seat legend */}
      <div className="flex items-center gap-5 mb-4 text-xs text-gray-400">
        <span className="flex items-center gap-1.5"><SeatIcon color="gray" /> Available</span>
        <span className="flex items-center gap-1.5"><SeatIcon color="red" /> Booked</span>
        <span className="flex items-center gap-1.5"><SeatIcon color="green" /> Selected</span>
      </div>

      {/* Grid */}
      <div className="space-y-1.5">
        {ROWS.map((row) => (
          <div key={row} className="flex items-center gap-1">
            <span className="w-5 text-xs text-gray-500 text-center font-mono">{row}</span>
            <div className="flex gap-1">
              {Array.from({ length: SEATS_PER_ROW }, (_, i) => {
                const seatId = `${row}${i + 1}`;
                const booked = bookedSet.has(seatId);
                const selected = selectedSeat === seatId;

                return (
                  <button
                    key={seatId}
                    disabled={booked}
                    onClick={() => onSelect(seatId)}
                    title={seatId}
                    className={[
                      "w-6 h-6 rounded-t-lg text-[9px] font-mono transition-all duration-150 border",
                      booked
                        ? "bg-red-900 border-red-800 text-red-700 cursor-not-allowed"
                        : selected
                        ? "bg-green-500 border-green-400 text-white scale-110 shadow-lg shadow-green-500/30"
                        : "bg-gray-700 border-gray-600 hover:bg-brand hover:border-brand hover:scale-110 hover:shadow-md hover:shadow-brand/30 cursor-pointer",
                    ].join(" ")}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SeatIcon({ color }) {
  const colors = {
    gray: "bg-gray-700 border-gray-600",
    red: "bg-red-900 border-red-800",
    green: "bg-green-500 border-green-400",
  };
  return <span className={`inline-block w-4 h-4 rounded-t border ${colors[color]}`} />;
}
