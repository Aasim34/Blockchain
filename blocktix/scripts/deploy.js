const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying BlockTix with account:", deployer.address);

  const initialPrice = ethers.parseEther("0.01"); // 0.01 ETH per ticket
  const BlockTix = await ethers.getContractFactory("BlockTix");
  const contract = await BlockTix.deploy(initialPrice);
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("BlockTix deployed to:", address);

  // Write ABI + address for frontend consumption
  const artifact = await hre.artifacts.readArtifact("BlockTix");
  const outputDir = path.join(__dirname, "..", "frontend", "src", "contracts");
  fs.mkdirSync(outputDir, { recursive: true });

  fs.writeFileSync(
    path.join(outputDir, "BlockTix.json"),
    JSON.stringify({ address, abi: artifact.abi }, null, 2)
  );
  console.log("Contract info written to frontend/src/contracts/BlockTix.json");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
