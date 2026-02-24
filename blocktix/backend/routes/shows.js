const router = require("express").Router();
const Show = require("../models/Show");
const Booking = require("../models/Booking");

// GET /api/shows?movieId=...
router.get("/", async (req, res) => {
  try {
    const filter = { isActive: true };
    if (req.query.movieId) filter.movie = req.query.movieId;
    const shows = await Show.find(filter).populate("movie").sort({ showTime: 1 });
    res.json(shows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/shows/:id/availability
// Returns show details + list of booked seat numbers (from DB)
router.get("/:id/availability", async (req, res) => {
  try {
    const show = await Show.findById(req.params.id).populate("movie");
    if (!show) return res.status(404).json({ error: "Show not found" });

    const bookings = await Booking.find({
      movieName: show.movie.title,
      showTime: show.showTime,
    }).select("seatNumber -_id");

    res.json({
      show,
      bookedSeats: bookings.map((b) => b.seatNumber),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
