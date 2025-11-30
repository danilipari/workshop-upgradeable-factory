import { expect } from "chai";
import { ethers, upgrades } from "hardhat";
import "@nomicfoundation/hardhat-chai-matchers";
import { NotarizationV1, NotarizationV2 } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("Notarization", function () {
  let notarizationV1: NotarizationV1;
  let notarizationV2: NotarizationV2;
  let owner: SignerWithAddress;
  let user: SignerWithAddress;

  const testHash = ethers.keccak256(ethers.toUtf8Bytes("Test Document"));

  describe("NotarizationV1", function () {
    beforeEach(async function () {
      [owner, user] = await ethers.getSigners();

      const NotarizationV1Factory = await ethers.getContractFactory("NotarizationV1");
      notarizationV1 = (await upgrades.deployProxy(NotarizationV1Factory, [], {
        initializer: "initialize",
        kind: "uups",
      })) as unknown as NotarizationV1;
    });

    it("Should deploy and initialize correctly", async function () {
      expect(await notarizationV1.version()).to.equal("1.0.0");
      expect(await notarizationV1.owner()).to.equal(owner.address);
    });

    it("Should notarize a document", async function () {
      await notarizationV1.notarize(testHash);
      expect(await notarizationV1.isNotarized(testHash)).to.be.true;
    });

    it("Should fail to notarize empty hash", async function () {
      await expect(
        notarizationV1.notarize(ethers.ZeroHash)
      ).to.be.revertedWith("Hash cannot be empty");
    });

    it("Should fail to notarize same document twice", async function () {
      await notarizationV1.notarize(testHash);
      await expect(
        notarizationV1.notarize(testHash)
      ).to.be.revertedWith("Already notarized");
    });

    it("Should track notarized count", async function () {
      expect(await notarizationV1.getNotarizedCount()).to.equal(0n);
      await notarizationV1.notarize(testHash);
      expect(await notarizationV1.getNotarizedCount()).to.equal(1n);
    });

    it("Should get document by index", async function () {
      await notarizationV1.notarize(testHash);
      expect(await notarizationV1.getDocumentHashByIndex(0)).to.equal(testHash);
    });

    it("Should emit event on notarization", async function () {
      await expect(notarizationV1.notarize(testHash))
        .to.emit(notarizationV1, "DocumentNotarized")
        .withArgs(testHash);
    });
  });

  describe("Upgrade to V2", function () {
    beforeEach(async function () {
      [owner, user] = await ethers.getSigners();

      const NotarizationV1Factory = await ethers.getContractFactory("NotarizationV1");
      notarizationV1 = (await upgrades.deployProxy(NotarizationV1Factory, [], {
        initializer: "initialize",
        kind: "uups",
      })) as unknown as NotarizationV1;

      await notarizationV1.notarize(testHash);
    });

    it("Should upgrade to V2 keeping data", async function () {
      const NotarizationV2Factory = await ethers.getContractFactory("NotarizationV2");
      notarizationV2 = (await upgrades.upgradeProxy(
        await notarizationV1.getAddress(),
        NotarizationV2Factory
      )) as unknown as NotarizationV2;

      expect(await notarizationV2.version()).to.equal("2.0.0");
      expect(await notarizationV2.isNotarized(testHash)).to.be.true;
      expect(await notarizationV2.getNotarizedCount()).to.equal(1n);
    });

    it("Should have new V2 features", async function () {
      const NotarizationV2Factory = await ethers.getContractFactory("NotarizationV2");
      notarizationV2 = (await upgrades.upgradeProxy(
        await notarizationV1.getAddress(),
        NotarizationV2Factory
      )) as unknown as NotarizationV2;

      const newHash = ethers.keccak256(ethers.toUtf8Bytes("New Document"));
      await notarizationV2.connect(user).notarize(newHash);

      const [author, timestamp, exists] = await notarizationV2.getNotarizationDetails(newHash);
      expect(author).to.equal(user.address);
      expect(timestamp).to.be.greaterThan(0);
      expect(exists).to.be.true;
    });

    it("Should emit event with author and timestamp", async function () {
      const NotarizationV2Factory = await ethers.getContractFactory("NotarizationV2");
      notarizationV2 = (await upgrades.upgradeProxy(
        await notarizationV1.getAddress(),
        NotarizationV2Factory
      )) as unknown as NotarizationV2;

      const newHash = ethers.keccak256(ethers.toUtf8Bytes("New Document"));
      const tx = await notarizationV2.connect(user).notarize(newHash);
      const receipt = await tx.wait();
      const block = await ethers.provider.getBlock(receipt!.blockNumber);

      await expect(tx)
        .to.emit(notarizationV2, "DocumentNotarized")
        .withArgs(newHash, user.address, block!.timestamp);
    });
  });
});
