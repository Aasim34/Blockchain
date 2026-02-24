const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("BlockTix", function () {
  let contract, owner, addr1, addr2;
  const TICKET_PRICE = ethers.parseEther("0.01");

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    const BlockTix = await ethers.getContractFactory("BlockTix");
    contract = await BlockTix.deploy(TICKET_PRICE);
    await contract.waitForDeployment();
  });

  it("deploys with correct initial ticket price", async function () {
    expect(await contract.ticketPrice()).to.equal(TICKET_PRICE);
  });

  it("sets deployer as admin", async function () {
    expect(await contract.admins(owner.address)).to.equal(true);
  });

  it("books a ticket successfully and mints NFT", async function () {
    const bookingHash = ethers.keccak256(ethers.toUtf8Bytes("booking1"));
    await contract
      .connect(addr1)
      .bookTicket("Inception", "2025-06-01 18:00", "A1", bookingHash, {
        value: TICKET_PRICE,
      });

    expect(await contract.ownerOf(0)).to.equal(addr1.address);
    expect(await contract.totalSupply()).to.equal(1);
  });

  it("reverts on duplicate seat booking", async function () {
    const hash = ethers.keccak256(ethers.toUtf8Bytes("booking1"));
    await contract
      .connect(addr1)
      .bookTicket("Inception", "2025-06-01 18:00", "A1", hash, {
        value: TICKET_PRICE,
      });

    await expect(
      contract
        .connect(addr2)
        .bookTicket("Inception", "2025-06-01 18:00", "A1", hash, {
          value: TICKET_PRICE,
        })
    ).to.be.revertedWith("Seat already booked");
  });

  it("reverts when payment is insufficient", async function () {
    const hash = ethers.keccak256(ethers.toUtf8Bytes("booking1"));
    await expect(
      contract
        .connect(addr1)
        .bookTicket("Inception", "2025-06-01 18:00", "B2", hash, {
          value: ethers.parseEther("0.001"),
        })
    ).to.be.revertedWith("Insufficient payment");
  });

  it("getTicket returns correct on-chain data", async function () {
    const hash = ethers.keccak256(ethers.toUtf8Bytes("booking1"));
    await contract
      .connect(addr1)
      .bookTicket("Inception", "2025-06-01 18:00", "C3", hash, {
        value: TICKET_PRICE,
      });

    const ticket = await contract.getTicket(0);
    expect(ticket.movieName).to.equal("Inception");
    expect(ticket.showTime).to.equal("2025-06-01 18:00");
    expect(ticket.seatNumber).to.equal("C3");
    expect(ticket.bookingHash).to.equal(hash);
  });

  it("getTokensByOwner returns correct token IDs", async function () {
    const h1 = ethers.keccak256(ethers.toUtf8Bytes("b1"));
    const h2 = ethers.keccak256(ethers.toUtf8Bytes("b2"));
    await contract
      .connect(addr1)
      .bookTicket("Inception", "2025-06-01 18:00", "D4", h1, {
        value: TICKET_PRICE,
      });
    await contract
      .connect(addr2)
      .bookTicket("Inception", "2025-06-01 18:00", "E5", h2, {
        value: TICKET_PRICE,
      });

    const tokens = await contract.getTokensByOwner(addr1.address);
    expect(tokens.length).to.equal(1);
    expect(tokens[0]).to.equal(0n);
  });

  it("emits TicketBooked event on booking", async function () {
    const hash = ethers.keccak256(ethers.toUtf8Bytes("booking_event"));
    await expect(
      contract
        .connect(addr1)
        .bookTicket("Dune", "2025-07-01 20:00", "F6", hash, {
          value: TICKET_PRICE,
        })
    )
      .to.emit(contract, "TicketBooked")
      .withArgs(0n, addr1.address, "Dune", "2025-07-01 20:00", "F6", hash);
  });

  it("allows owner to set ticket price", async function () {
    const newPrice = ethers.parseEther("0.02");
    await contract.setTicketPrice(newPrice);
    expect(await contract.ticketPrice()).to.equal(newPrice);
  });

  it("non-admin cannot set ticket price", async function () {
    await expect(
      contract.connect(addr1).setTicketPrice(ethers.parseEther("0.5"))
    ).to.be.revertedWith("Not admin");
  });

  it("refunds overpayment", async function () {
    const hash = ethers.keccak256(ethers.toUtf8Bytes("refund_test"));
    const overpay = ethers.parseEther("0.05");
    const balanceBefore = await ethers.provider.getBalance(addr1.address);

    const tx = await contract
      .connect(addr1)
      .bookTicket("Dune", "2025-07-01 20:00", "G7", hash, {
        value: overpay,
      });
    const receipt = await tx.wait();
    const gasCost = receipt.gasUsed * receipt.gasPrice;
    const balanceAfter = await ethers.provider.getBalance(addr1.address);

    // User paid ticketPrice + gas, not the full overpay
    const spent = balanceBefore - balanceAfter;
    expect(spent).to.be.closeTo(TICKET_PRICE + gasCost, ethers.parseEther("0.0001"));
  });

  it("owner can withdraw contract balance", async function () {
    const hash = ethers.keccak256(ethers.toUtf8Bytes("withdraw_test"));
    await contract
      .connect(addr1)
      .bookTicket("Dune", "2025-07-01 20:00", "H8", hash, {
        value: TICKET_PRICE,
      });

    const ownerBefore = await ethers.provider.getBalance(owner.address);
    await contract.withdraw();
    const ownerAfter = await ethers.provider.getBalance(owner.address);
    expect(ownerAfter).to.be.greaterThan(ownerBefore);
  });
});
