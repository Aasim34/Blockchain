const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    tokenId: { type: String, required: true, unique: true },
    movieName: { type: String, required: true },
    showTime: { type: String, required: true },
    seatNumber: { type: String, required: true },
    buyerAddress: { type: String, required: true, lowercase: true },
    transactionHash: { type: String, required: true },
    bookingHash: { type: String, default: "" },
    ticketPriceEth: { type: String, required: true },
  },
  { timestamps: true }
);

// Compound unique: same seat cannot be booked twice for same movie+show
bookingSchema.index({ movieName: 1, showTime: 1, seatNumber: 1 }, { unique: true });

module.exports = mongoose.model("Booking", bookingSchema);
