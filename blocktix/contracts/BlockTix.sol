// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title BlockTix – on-chain movie ticket NFT
contract BlockTix is ERC721, Ownable, ReentrancyGuard {
    // ─── State ────────────────────────────────────────────────────────────────

    uint256 public ticketPrice;
    uint256 private _tokenIdCounter;

    struct TicketData {
        string  movieName;
        string  showTime;
        string  seatNumber;
        bytes32 bookingHash;
    }

    /// tokenId → ticket metadata
    mapping(uint256 => TicketData) private _tickets;

    /// keccak256(movieName, showTime, seatNumber) → booked?
    mapping(bytes32 => bool) public seatBooked;

    /// admin allowlist (owner is always effectively admin)
    mapping(address => bool) public admins;

    // ─── Events ───────────────────────────────────────────────────────────────

    event TicketBooked(
        uint256 indexed tokenId,
        address indexed buyer,
        string  movieName,
        string  showTime,
        string  seatNumber,
        bytes32 bookingHash
    );

    event AdminSet(address indexed account, bool status);
    event TicketPriceSet(uint256 newPrice);
    event Withdrawn(address indexed to, uint256 amount);

    // ─── Constructor ──────────────────────────────────────────────────────────

    constructor(uint256 _initialPrice)
        ERC721("BlockTix", "BTIX")
        Ownable(msg.sender)
    {
        ticketPrice = _initialPrice;
        admins[msg.sender] = true;
    }

    // ─── Modifiers ────────────────────────────────────────────────────────────

    modifier onlyAdmin() {
        require(admins[msg.sender] || msg.sender == owner(), "Not admin");
        _;
    }

    // ─── Admin management ─────────────────────────────────────────────────────

    function setAdmin(address account, bool status) external onlyOwner {
        require(account != address(0), "Zero address");
        admins[account] = status;
        emit AdminSet(account, status);
    }

    function setTicketPrice(uint256 newPrice) external onlyAdmin {
        ticketPrice = newPrice;
        emit TicketPriceSet(newPrice);
    }

    // ─── Booking ──────────────────────────────────────────────────────────────

    function bookTicket(
        string calldata movieName,
        string calldata showTime,
        string calldata seatNumber,
        bytes32 bookingHash
    ) external payable nonReentrant {
        require(msg.value >= ticketPrice, "Insufficient payment");

        bytes32 seatKey = keccak256(abi.encodePacked(movieName, showTime, seatNumber));
        require(!seatBooked[seatKey], "Seat already booked");

        seatBooked[seatKey] = true;

        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _tickets[tokenId] = TicketData({
            movieName:   movieName,
            showTime:    showTime,
            seatNumber:  seatNumber,
            bookingHash: bookingHash
        });

        _safeMint(msg.sender, tokenId);

        // Refund overpayment
        if (msg.value > ticketPrice) {
            (bool ok, ) = payable(msg.sender).call{value: msg.value - ticketPrice}("");
            require(ok, "Refund failed");
        }

        emit TicketBooked(tokenId, msg.sender, movieName, showTime, seatNumber, bookingHash);
    }

    // ─── Views ────────────────────────────────────────────────────────────────

    function getTicket(uint256 tokenId) external view returns (TicketData memory) {
        require(tokenId < _tokenIdCounter, "Token does not exist");
        return _tickets[tokenId];
    }

    function getTokensByOwner(address ownerAddr) external view returns (uint256[] memory) {
        uint256 total = _tokenIdCounter;
        uint256 count = 0;
        for (uint256 i = 0; i < total; i++) {
            if (_ownerOf(i) == ownerAddr) count++;
        }
        uint256[] memory result = new uint256[](count);
        uint256 idx = 0;
        for (uint256 i = 0; i < total; i++) {
            if (_ownerOf(i) == ownerAddr) result[idx++] = i;
        }
        return result;
    }

    function totalSupply() external view returns (uint256) {
        return _tokenIdCounter;
    }

    // ─── Finance ─────────────────────────────────────────────────────────────

    function withdraw() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        require(balance > 0, "Nothing to withdraw");
        (bool ok, ) = payable(owner()).call{value: balance}("");
        require(ok, "Withdraw failed");
        emit Withdrawn(owner(), balance);
    }
}
