# BlockTix – Blockchain-Based Secure Movie Ticket Booking Platform

BlockTix is a full-stack dApp where each movie ticket is an **ERC-721 NFT** minted on **Ethereum Sepolia**. Movie name, show time, and seat number are stored on-chain; the contract prevents duplicate seat booking.

---

## Repository structure

```
blocktix/
├── contracts/          Solidity smart contracts
│   └── BlockTix.sol
├── scripts/
│   └── deploy.js       Deployment script (writes ABI to frontend)
├── test/
│   └── BlockTix.test.js  Hardhat tests
├── hardhat.config.js
├── backend/            Node.js + Express API
│   ├── models/         Mongoose models (Movie, Show, Booking)
│   ├── routes/         REST routes
│   ├── middleware/
│   └── server.js
└── frontend/           React + Vite + Tailwind dApp
    └── src/
        ├── context/    WalletContext (MetaMask)
        ├── pages/      Home, MovieDetails, Dashboard, Admin
        ├── components/ Navbar, SeatGrid, SuccessModal, MovieCard
        └── utils/      Contract helpers
```

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Wallet | MetaMask + ethers.js v6 |
| Blockchain | Solidity 0.8.26, Hardhat, OpenZeppelin |
| Network | Ethereum Sepolia testnet |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose) |

---

## Setup

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9
- MongoDB (local or Atlas)
- MetaMask browser extension

---

### 1. Smart contract (Hardhat)

```bash
cd blocktix
npm install

# Run tests (all should pass)
npx hardhat test

# Deploy to Sepolia
cp .env.example .env
# Fill in .env:
#   SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/<KEY>
#   PRIVATE_KEY=<deployer-private-key>
#   ETHERSCAN_API_KEY=<optional>

npm run deploy:sepolia
# Outputs contract address and writes ABI to frontend/src/contracts/BlockTix.json
```

**`.env` example:**

```env
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_deployer_wallet_private_key_here
ETHERSCAN_API_KEY=your_etherscan_api_key_here
```

---

### 2. Backend

```bash
cd blocktix/backend
npm install

cp .env.example .env
# Fill in .env

npm run dev      # development (nodemon)
# OR
npm start        # production
```

**`backend/.env` example:**

```env
MONGO_URI=mongodb://localhost:27017/blocktix
PORT=5000
CONTRACT_ADDRESS=0xYourDeployedContractAddressHere
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
ADMIN_WALLETS=0xAdminWallet1,0xAdminWallet2
```

> `ADMIN_WALLETS` is a comma-separated list of Ethereum addresses allowed to access admin API routes. The frontend sends `x-wallet-address` header for authentication.

---

### 3. Frontend

```bash
cd blocktix/frontend
npm install

cp .env.example .env    # optional – vite proxies /api to localhost:5000 by default

npm run dev             # http://localhost:5173
# OR
npm run build           # production build → dist/
```

**`frontend/.env` example (optional):**

```env
VITE_CONTRACT_ADDRESS=0xYourDeployedContractAddressHere
VITE_API_URL=http://localhost:5000
```

> After deploying the contract, update `frontend/src/contracts/BlockTix.json` with the deployed address (the deploy script does this automatically).

---

## Usage flow

1. **Admin** creates movies and shows via the Admin page (wallet must be in `ADMIN_WALLETS`).
2. **User** connects MetaMask, browses movies on the Home page.
3. **User** clicks a movie → selects a show → picks a seat on the animated 10×20 grid.
4. **User** clicks **Book Ticket** → MetaMask prompts for gas + ticket price.
5. Transaction confirmed → NFT minted → success popup shown.
6. **Dashboard** shows all owned NFT tickets (read directly from chain).
7. **User** can transfer a ticket NFT to another wallet from the Dashboard.

---

## Smart contract details

**`BlockTix.sol`** — ERC-721 + Ownable + ReentrancyGuard

| Function | Description |
|---|---|
| `bookTicket(movieName, showTime, seatNumber, bookingHash)` | Mints NFT; requires `msg.value >= ticketPrice`; reverts on duplicate seat |
| `getTicket(tokenId)` | Returns on-chain `TicketData` struct |
| `getTokensByOwner(address)` | Returns all token IDs owned by an address |
| `setTicketPrice(price)` | Admin-only price update |
| `setAdmin(address, bool)` | Owner-only admin management |
| `withdraw()` | Owner-only ETH withdrawal |

**Event:** `TicketBooked(tokenId, buyer, movieName, showTime, seatNumber, bookingHash)`

---

## API reference

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/movies` | — | List active movies |
| GET | `/api/movies/:id` | — | Get movie details |
| GET | `/api/shows?movieId=` | — | List shows (optionally filtered) |
| GET | `/api/shows/:id/availability` | — | Show + booked seats |
| POST | `/api/bookings` | — | Record booking after on-chain confirmation |
| GET | `/api/bookings?address=` | — | Get bookings (optionally by address) |
| POST | `/api/admin/movies` | admin wallet | Create movie |
| PATCH | `/api/admin/movies/:id` | admin wallet | Update movie |
| DELETE | `/api/admin/movies/:id` | admin wallet | Soft-delete movie |
| POST | `/api/admin/shows` | admin wallet | Create show |
| PATCH | `/api/admin/shows/:id/price` | admin wallet | Update ticket price |
| DELETE | `/api/admin/shows/:id` | admin wallet | Soft-delete show |
| GET | `/api/admin/stats` | admin wallet | Platform statistics |
| GET | `/api/admin/logs` | admin wallet | On-chain TicketBooked events |

---

## Security notes

- Seat double-booking is **enforced on-chain** via a `keccak256(movieName, showTime, seatNumber)` mapping.
- Each ticket stores a `bookingHash` (keccak256 of all booking params + random salt) for receipt integrity.
- `withdraw()` and `setAdmin()` are guarded by `onlyOwner` + `nonReentrant`.
- Overpayment is refunded within the same transaction.
- Admin backend routes require `x-wallet-address` header matching the `ADMIN_WALLETS` allowlist.

---

## Running tests

```bash
cd blocktix
npx hardhat test
```

Expected output: **12 passing**
