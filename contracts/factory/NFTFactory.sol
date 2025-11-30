// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import "./SimpleNFT.sol";

contract NFTFactory {
    address[] public deployedNFTs;
    mapping(address => address[]) public nftsByCreator;

    event NFTDeployed(
        address indexed nftAddress,
        address indexed creator,
        string name,
        string symbol
    );

    function createNFT(
        string memory name,
        string memory symbol
    ) external returns (address nftAddress) {
        SimpleNFT newNFT = new SimpleNFT(name, symbol, msg.sender);
        nftAddress = address(newNFT);

        deployedNFTs.push(nftAddress);
        nftsByCreator[msg.sender].push(nftAddress);

        emit NFTDeployed(nftAddress, msg.sender, name, symbol);
        return nftAddress;
    }

    function getTotalDeployed() external view returns (uint256) {
        return deployedNFTs.length;
    }

    function getNFTsByCreator(address creator) external view returns (address[] memory) {
        return nftsByCreator[creator];
    }

    function getAllDeployedNFTs() external view returns (address[] memory) {
        return deployedNFTs;
    }
}
