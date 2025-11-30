// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";

contract NotarizationV2 is Initializable, UUPSUpgradeable, OwnableUpgradeable {
    struct NotarizationRecord {
        address author;
        uint256 timestamp;
    }

    // Variabili della V1 - NON MODIFICARE L'ORDINE
    mapping(bytes32 => bool) private notarizedDocuments;
    bytes32[] private documentHashes;

    // Nuove variabili della V2 - aggiungere DOPO quelle della V1
    mapping(bytes32 => NotarizationRecord) private notarizationRecords;

    event DocumentNotarized(bytes32 indexed documentHash, address indexed author, uint256 timestamp);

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

        notarizationRecords[documentHash] = NotarizationRecord({
            author: msg.sender,
            timestamp: block.timestamp
        });

        emit DocumentNotarized(documentHash, msg.sender, block.timestamp);
    }

    function isNotarized(bytes32 documentHash) external view returns (bool) {
        return notarizedDocuments[documentHash];
    }

    function getNotarizationDetails(bytes32 documentHash)
        external
        view
        returns (address author, uint256 timestamp, bool exists)
    {
        exists = notarizedDocuments[documentHash];
        if (exists) {
            NotarizationRecord memory record = notarizationRecords[documentHash];
            author = record.author;
            timestamp = record.timestamp;
        }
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
        return "2.0.0";
    }
}
