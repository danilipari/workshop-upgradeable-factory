import { expect } from "chai";
import { ethers } from "hardhat";
import "@nomicfoundation/hardhat-chai-matchers";
import { NFTFactory, NFTCloneFactory, SimpleNFT, SimpleNFTCloneable } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("NFT Factories", function () {
  let owner: SignerWithAddress;
  let user: SignerWithAddress;

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();
  });

  describe("NFTFactory", function () {
    let factory: NFTFactory;

    beforeEach(async function () {
      const NFTFactoryContract = await ethers.getContractFactory("NFTFactory");
      factory = await NFTFactoryContract.deploy();
    });

    it("Should deploy factory", async function () {
      expect(await factory.getTotalDeployed()).to.equal(0n);
    });

    it("Should create NFT", async function () {
      await factory.createNFT("Test Collection", "TEST");
      expect(await factory.getTotalDeployed()).to.equal(1n);
    });

    it("Should track NFT by creator", async function () {
      await factory.connect(user).createNFT("User Collection", "UC");
      const userNFTs = await factory.getNFTsByCreator(user.address);
      expect(userNFTs.length).to.equal(1);
    });

    it("Should emit event on creation", async function () {
      await expect(factory.createNFT("Test", "TST"))
        .to.emit(factory, "NFTDeployed");
    });

    it("Created NFT should be functional", async function () {
      await factory.connect(user).createNFT("Test", "TST");
      const nftAddress = await factory.deployedNFTs(0);
      const nft = await ethers.getContractAt("SimpleNFT", nftAddress) as SimpleNFT;

      expect(await nft.name()).to.equal("Test");
      expect(await nft.symbol()).to.equal("TST");
      expect(await nft.owner()).to.equal(user.address);

      await nft.connect(user).mint(user.address);
      expect(await nft.totalSupply()).to.equal(1n);
    });

    it("Should create multiple NFTs", async function () {
      await factory.createNFT("NFT1", "N1");
      await factory.createNFT("NFT2", "N2");
      await factory.createNFT("NFT3", "N3");
      expect(await factory.getTotalDeployed()).to.equal(3n);
    });
  });

  describe("NFTCloneFactory", function () {
    let cloneFactory: NFTCloneFactory;

    beforeEach(async function () {
      const NFTCloneFactoryContract = await ethers.getContractFactory("NFTCloneFactory");
      cloneFactory = await NFTCloneFactoryContract.deploy();
    });

    it("Should deploy factory with implementation", async function () {
      expect(await cloneFactory.getTotalCloned()).to.equal(0n);
      const impl = await cloneFactory.implementation();
      expect(impl).to.not.equal(ethers.ZeroAddress);
    });

    it("Should clone NFT", async function () {
      await cloneFactory.createNFT("Clone Collection", "CLONE");
      expect(await cloneFactory.getTotalCloned()).to.equal(1n);
    });

    it("Should track clone by creator", async function () {
      await cloneFactory.connect(user).createNFT("User Clone", "UC");
      const userClones = await cloneFactory.getNFTsByCreator(user.address);
      expect(userClones.length).to.equal(1);
    });

    it("Should emit event on clone", async function () {
      await expect(cloneFactory.createNFT("Test", "TST"))
        .to.emit(cloneFactory, "NFTCloned");
    });

    it("Cloned NFT should be functional", async function () {
      await cloneFactory.connect(user).createNFT("Test", "TST");
      const cloneAddress = await cloneFactory.clonedNFTs(0);
      const clone = await ethers.getContractAt("SimpleNFTCloneable", cloneAddress) as SimpleNFTCloneable;

      expect(await clone.owner()).to.equal(user.address);

      await clone.connect(user).mint(user.address);
      expect(await clone.totalSupply()).to.equal(1n);
    });

    it("Should create deterministic clone", async function () {
      const salt = ethers.keccak256(ethers.toUtf8Bytes("test-salt"));
      const predicted = await cloneFactory.predictDeterministicAddress(salt);

      await cloneFactory.createNFTDeterministic("Det", "DET", salt);
      const cloneAddress = await cloneFactory.clonedNFTs(0);

      expect(cloneAddress).to.equal(predicted);
    });

    it("Should fail to create duplicate deterministic clone", async function () {
      const salt = ethers.keccak256(ethers.toUtf8Bytes("test-salt"));
      await cloneFactory.createNFTDeterministic("Det1", "DET", salt);

      await expect(
        cloneFactory.createNFTDeterministic("Det2", "DET", salt)
      ).to.be.reverted;
    });

    it("Should use less gas than standard factory", async function () {
      const NFTFactoryContract = await ethers.getContractFactory("NFTFactory");
      const standardFactory = await NFTFactoryContract.deploy();

      const tx1 = await standardFactory.createNFT("Standard", "STD");
      const receipt1 = await tx1.wait();

      const tx2 = await cloneFactory.createNFT("Clone", "CLN");
      const receipt2 = await tx2.wait();

      expect(receipt2!.gasUsed).to.be.lessThan(receipt1!.gasUsed);
    });
  });
});
