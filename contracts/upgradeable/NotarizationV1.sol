// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";

contract NotarizationV1 is Initializable, UUPSUpgradeable, OwnableUpgradeable {
    mapping(bytes32 => bool) private notarizedDocuments;
    bytes32[] private documentHashes;

    event DocumentNotarized(bytes32 indexed documentHash);

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    function initialize() public initializer {
        __Ownable_init(msg.sender);
        __UUPSUpgradeable_init();
    }

    function notarize(bytes32 documentHash) external {
        require(documentHash != bytes32(0), "Hash cannot be empty");
        require(!notarizedDocuments[documentHash], "Already notarized");

        notarizedDocuments[documentHash] = true;
        documentHashes.push(documentHash);

        emit DocumentNotarized(documentHash);
    }

    function isNotarized(bytes32 documentHash) external view returns (bool) {
        return notarizedDocuments[documentHash];
    }

    function getNotarizedCount() external view returns (uint256) {
        return documentHashes.length;
    }

    function getDocumentHashByIndex(uint256 index) external view returns (bytes32) {
        require(index < documentHashes.length, "Index out of bounds");
        return documentHashes[index];
    }

    function _authorizeUpgrade(address newImplementation) internal override onlyOwner {}

    function version() public pure virtual returns (string memory) {
        return "1.0.0";
    }
}
