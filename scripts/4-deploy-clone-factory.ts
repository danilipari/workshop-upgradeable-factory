import { ethers } from "hardhat";

async function main() {
  console.log("Deploying NFTCloneFactory...\n");

  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Balance:", ethers.formatEther(balance), "ETH\n");

  const NFTCloneFactory = await ethers.getContractFactory("NFTCloneFactory");
  const factory = await NFTCloneFactory.deploy();
  await factory.waitForDeployment();

  const factoryAddress = await factory.getAddress();
  const implAddress = await factory.implementation();
  console.log("✓ Factory deployed:", factoryAddress);
  console.log("✓ Implementation:", implAddress);

  // Clone 3 NFTs
  console.log("\nCloning NFTs...");

  const tx1 = await factory.createNFT("Clone One", "C1");
  const receipt1 = await tx1.wait();
  const clone1 = await factory.clonedNFTs(0);
  console.log("✓ Clone #1:", clone1, "- Gas:", receipt1?.gasUsed.toString());

  const tx2 = await factory.createNFT("Clone Two", "C2");
  const receipt2 = await tx2.wait();
  const clone2 = await factory.clonedNFTs(1);
  console.log("✓ Clone #2:", clone2, "- Gas:", receipt2?.gasUsed.toString());

  const tx3 = await factory.createNFT("Clone Three", "C3");
  const receipt3 = await tx3.wait();
  const clone3 = await factory.clonedNFTs(2);
  console.log("✓ Clone #3:", clone3, "- Gas:", receipt3?.gasUsed.toString());

  // Deterministic clone
  console.log("\nCreating deterministic clone...");
  const salt = ethers.keccak256(ethers.toUtf8Bytes("my-salt"));
  const predicted = await factory.predictDeterministicAddress(salt);
  console.log("Predicted:", predicted);

  const tx4 = await factory.createNFTDeterministic("Deterministic", "DET", salt);
  const receipt4 = await tx4.wait();
  const clone4 = await factory.clonedNFTs(3);
  console.log("✓ Clone #4:", clone4, "- Gas:", receipt4?.gasUsed.toString());
  console.log("Match:", clone4 === predicted);

  const avgGas = (BigInt(receipt1!.gasUsed) + BigInt(receipt2!.gasUsed) +
                  BigInt(receipt3!.gasUsed) + BigInt(receipt4!.gasUsed)) / 4n;
  console.log("\nAverage gas:", avgGas.toString());
  console.log("(~10x less than standard factory!)");

  // Test clone
  const nft = await ethers.getContractAt("SimpleNFTCloneable", clone1);
  const mintTx = await nft.mint(deployer.address);
  await mintTx.wait();
  console.log("✓ Minted NFT on first clone");

  console.log("\nFactory:", factoryAddress);
  console.log("Implementation:", implAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
