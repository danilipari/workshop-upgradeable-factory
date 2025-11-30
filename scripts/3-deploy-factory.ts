import { ethers } from "hardhat";

async function main() {
  console.log("Deploying NFTFactory...\n");

  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Balance:", ethers.formatEther(balance), "ETH\n");

  const NFTFactory = await ethers.getContractFactory("NFTFactory");
  const factory = await NFTFactory.deploy();
  await factory.waitForDeployment();

  const factoryAddress = await factory.getAddress();
  console.log("✓ Factory deployed:", factoryAddress);

  // Deploy 3 NFTs
  console.log("\nDeploying NFTs...");

  const tx1 = await factory.createNFT("Collection One", "C1");
  const receipt1 = await tx1.wait();
  const nft1 = await factory.deployedNFTs(0);
  console.log("✓ NFT #1:", nft1, "- Gas:", receipt1?.gasUsed.toString());

  const tx2 = await factory.createNFT("Collection Two", "C2");
  const receipt2 = await tx2.wait();
  const nft2 = await factory.deployedNFTs(1);
  console.log("✓ NFT #2:", nft2, "- Gas:", receipt2?.gasUsed.toString());

  const tx3 = await factory.createNFT("Collection Three", "C3");
  const receipt3 = await tx3.wait();
  const nft3 = await factory.deployedNFTs(2);
  console.log("✓ NFT #3:", nft3, "- Gas:", receipt3?.gasUsed.toString());

  const avgGas = (BigInt(receipt1!.gasUsed) + BigInt(receipt2!.gasUsed) + BigInt(receipt3!.gasUsed)) / 3n;
  console.log("\nAverage gas:", avgGas.toString());

  // Test NFT
  const nft = await ethers.getContractAt("SimpleNFT", nft1);
  const mintTx = await nft.mint(deployer.address);
  await mintTx.wait();
  console.log("✓ Minted NFT on first collection");

  console.log("\nFactory:", factoryAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
