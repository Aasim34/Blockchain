const router = require("express").Router();
const Movie = require("../models/Movie");
const Show = require("../models/Show");
const Booking = require("../models/Booking");
const { ethers } = require("ethers");
const adminAuth = require("../middleware/adminAuth");

// All admin routes require wallet-based auth
router.use(adminAuth);

// POST /api/admin/movies
router.post("/movies", async (req, res) => {
  try {
    const { title, description, genre, language, duration, posterUrl } = req.body;
    if (!title) return res.status(400).json({ error: "title is required" });
    const movie = await Movie.create({ title, description, genre, language, duration, posterUrl });
    res.status(201).json(movie);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/admin/movies/:id
router.patch("/movies/:id", async (req, res) => {
  try {
    const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!movie) return res.status(404).json({ error: "Movie not found" });
    res.json(movie);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/admin/movies/:id
router.delete("/movies/:id", async (req, res) => {
  try {
    await Movie.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/shows
router.post("/shows", async (req, res) => {
  try {
    const { movie, showTime, venue, ticketPrice } = req.body;
    if (!movie || !showTime || !ticketPrice)
      return res.status(400).json({ error: "movie, showTime and ticketPrice are required" });
    const show = await Show.create({ movie, showTime, venue, ticketPrice });
    await show.populate("movie");
    res.status(201).json(show);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/admin/shows/:id/price
router.patch("/shows/:id/price", async (req, res) => {
  try {
    const { ticketPrice } = req.body;
    if (!ticketPrice) return res.status(400).json({ error: "ticketPrice required" });
    const show = await Show.findByIdAndUpdate(req.params.id, { ticketPrice }, { new: true }).populate("movie");
    if (!show) return res.status(404).json({ error: "Show not found" });
    res.json(show);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/admin/shows/:id
router.delete("/shows/:id", async (req, res) => {
  try {
    await Show.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/stats
router.get("/stats", async (req, res) => {
  try {
    const [totalMovies, totalShows, totalBookings] = await Promise.all([
      Movie.countDocuments({ isActive: true }),
      Show.countDocuments({ isActive: true }),
      Booking.countDocuments(),
    ]);
    res.json({ totalMovies, totalShows, totalBookings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/logs — query TicketBooked events from chain
router.get("/logs", async (req, res) => {
  try {
    const rpcUrl = process.env.SEPOLIA_RPC_URL;
    const contractAddress = process.env.CONTRACT_ADDRESS;
    if (!rpcUrl || !contractAddress) {
      return res.status(503).json({ error: "RPC URL or contract address not configured" });
    }

    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const abi = [
      "event TicketBooked(uint256 indexed tokenId, address indexed buyer, string movieName, string showTime, string seatNumber, bytes32 bookingHash)",
    ];
    const contract = new ethers.Contract(contractAddress, abi, provider);
    const fromBlock = req.query.fromBlock ? Number(req.query.fromBlock) : 0;
    const events = await contract.queryFilter("TicketBooked", fromBlock, "latest");

    const logs = events.map((e) => ({
      tokenId: e.args.tokenId.toString(),
      buyer: e.args.buyer,
      movieName: e.args.movieName,
      showTime: e.args.showTime,
      seatNumber: e.args.seatNumber,
      bookingHash: e.args.bookingHash,
      transactionHash: e.transactionHash,
      blockNumber: e.blockNumber,
    }));

    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
