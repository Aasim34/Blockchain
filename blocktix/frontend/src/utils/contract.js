import { ethers } from "ethers";
import contractInfo from "../contracts/BlockTix.json";

export function getContract(signerOrProvider) {
  return new ethers.Contract(contractInfo.address, contractInfo.abi, signerOrProvider);
}

export function getContractAddress() {
  return contractInfo.address;
}

/**
 * Generate a booking hash from ticket components.
 * Mirrors the off-chain helper — actual verification is done on-chain via bookingHash storage.
 */
export function generateBookingHash(movieName, showTime, seatNumber, buyer, priceWei, salt) {
  return ethers.keccak256(
    ethers.solidityPacked(
      ["string", "string", "string", "address", "uint256", "bytes32"],
      [movieName, showTime, seatNumber, buyer, priceWei, salt]
    )
  );
}
