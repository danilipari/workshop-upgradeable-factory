import { ethers, upgrades } from "hardhat";

async function main() {
  console.log("Deploying NotarizationV1...\n");

  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Balance:", ethers.formatEther(balance), "ETH\n");

  const NotarizationV1 = await ethers.getContractFactory("NotarizationV1");
  const notarization = await upgrades.deployProxy(NotarizationV1, [], {
    initializer: "initialize",
    kind: "uups",
  });

  await notarization.waitForDeployment();
  const proxyAddress = await notarization.getAddress();

  console.log("✓ Proxy deployed:", proxyAddress);

  const implementationAddress = await upgrades.erc1967.getImplementationAddress(proxyAddress);
  console.log("✓ Implementation:", implementationAddress);

  const version = await notarization.version();
  console.log("✓ Version:", version);

  // Test notarizzazione
  console.log("\nTesting...");
  const testHash = ethers.keccak256(ethers.toUtf8Bytes("Test Document"));
  const tx = await notarization.notarize(testHash);
  await tx.wait();

  const isNotarized = await notarization.isNotarized(testHash);
  console.log("✓ Document notarized:", isNotarized);

  console.log("\nSave this:");
  console.log("PROXY_ADDRESS=" + proxyAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
