const router = require("express").Router();
const Booking = require("../models/Booking");

// POST /api/bookings  — called after on-chain tx confirmed
router.post("/", async (req, res) => {
  try {
    const {
      tokenId,
      movieName,
      showTime,
      seatNumber,
      buyerAddress,
      transactionHash,
      bookingHash,
      ticketPriceEth,
    } = req.body;

    if (!tokenId || !movieName || !showTime || !seatNumber || !buyerAddress || !transactionHash) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const booking = await Booking.create({
      tokenId: String(tokenId),
      movieName,
      showTime,
      seatNumber,
      buyerAddress: buyerAddress.toLowerCase(),
      transactionHash,
      bookingHash: bookingHash || "",
      ticketPriceEth: ticketPriceEth || "0",
    });

    res.status(201).json(booking);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Booking already recorded" });
    }
    res.status(500).json({ error: err.message });
  }
});

// GET /api/bookings?address=0x...
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.address) filter.buyerAddress = req.query.address.toLowerCase();
    const bookings = await Booking.find(filter).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
