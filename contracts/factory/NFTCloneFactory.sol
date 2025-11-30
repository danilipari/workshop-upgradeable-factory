// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import "@openzeppelin/contracts/proxy/Clones.sol";
import "./SimpleNFTCloneable.sol";

contract NFTCloneFactory {
    address public immutable implementation;
    address[] public clonedNFTs;
    mapping(address => address[]) public nftsByCreator;

    event NFTCloned(
        address indexed nftAddress,
        address indexed creator,
        string name,
        string symbol
    );

    constructor() {
        implementation = address(new SimpleNFTCloneable());
    }

    function createNFT(
        string memory name,
        string memory symbol
    ) external returns (address nftAddress) {
        nftAddress = Clones.clone(implementation);
        SimpleNFTCloneable(nftAddress).initialize(name, symbol, msg.sender);

        clonedNFTs.push(nftAddress);
        nftsByCreator[msg.sender].push(nftAddress);

        emit NFTCloned(nftAddress, msg.sender, name, symbol);
        return nftAddress;
    }

    function createNFTDeterministic(
        string memory name,
        string memory symbol,
        bytes32 salt
    ) external returns (address nftAddress) {
        nftAddress = Clones.cloneDeterministic(implementation, salt);
        SimpleNFTCloneable(nftAddress).initialize(name, symbol, msg.sender);

        clonedNFTs.push(nftAddress);
        nftsByCreator[msg.sender].push(nftAddress);

        emit NFTCloned(nftAddress, msg.sender, name, symbol);
        return nftAddress;
    }

    function predictDeterministicAddress(bytes32 salt) external view returns (address) {
        return Clones.predictDeterministicAddress(implementation, salt);
    }

    function getTotalCloned() external view returns (uint256) {
        return clonedNFTs.length;
    }

    function getNFTsByCreator(address creator) external view returns (address[] memory) {
        return nftsByCreator[creator];
    }

    function getAllClonedNFTs() external view returns (address[] memory) {
        return clonedNFTs;
    }

    function getImplementation() external view returns (address) {
        return implementation;
    }
}
