const mongoose = require("mongoose");

const showSchema = new mongoose.Schema(
  {
    movie: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
    showTime: { type: String, required: true }, // e.g. "2025-06-01 18:00"
    venue: { type: String, default: "Main Auditorium" },
    ticketPrice: { type: String, required: true }, // in ETH, stored as string
    totalSeats: { type: Number, default: 200 }, // 10 rows x 20 seats
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Show", showSchema);
