import { ethers, upgrades } from "hardhat";

async function main() {
  const PROXY_ADDRESS = process.env.PROXY_ADDRESS || "";

  if (!PROXY_ADDRESS) {
    throw new Error("Set PROXY_ADDRESS environment variable");
  }

  console.log("Upgrading Notarization...\n");

  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  console.log("Proxy:", PROXY_ADDRESS);

  // Check stato V1
  const notarizationV1 = await ethers.getContractAt("NotarizationV1", PROXY_ADDRESS);
  const versionBefore = await notarizationV1.version();
  const countBefore = await notarizationV1.getNotarizedCount();
  console.log("\nBefore upgrade:");
  console.log("Version:", versionBefore);
  console.log("Documents:", countBefore.toString());

  // Upgrade a V2
  console.log("\nUpgrading to V2...");
  const NotarizationV2 = await ethers.getContractFactory("NotarizationV2");
  const upgraded = await upgrades.upgradeProxy(PROXY_ADDRESS, NotarizationV2);
  await upgraded.waitForDeployment();

  const newImplementation = await upgrades.erc1967.getImplementationAddress(PROXY_ADDRESS);
  console.log("✓ New implementation:", newImplementation);

  // Check stato V2
  const notarizationV2 = await ethers.getContractAt("NotarizationV2", PROXY_ADDRESS);
  const versionAfter = await notarizationV2.version();
  const countAfter = await notarizationV2.getNotarizedCount();
  console.log("\nAfter upgrade:");
  console.log("Version:", versionAfter);
  console.log("Documents:", countAfter.toString());

  // Test nuove feature V2
  console.log("\nTesting V2 features...");
  const newHash = ethers.keccak256(ethers.toUtf8Bytes("New Doc V2"));
  const tx = await notarizationV2.notarize(newHash);
  await tx.wait();

  const [author, timestamp, exists] = await notarizationV2.getNotarizationDetails(newHash);
  console.log("✓ Author:", author);
  console.log("✓ Timestamp:", new Date(Number(timestamp) * 1000).toISOString());
  console.log("✓ Exists:", exists);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
