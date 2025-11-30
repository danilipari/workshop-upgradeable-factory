// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract SimpleNFTCloneable is ERC721, Ownable {
    uint256 private _tokenIdCounter;
    string private _baseTokenURI;
    bool private _initialized;

    constructor() ERC721("", "") Ownable(msg.sender) {
        _initialized = true;
    }

    function initialize(
        string memory,
        string memory,
        address initialOwner
    ) external {
        require(!_initialized, "Already initialized");
        require(initialOwner != address(0), "Invalid owner");
        _initialized = true;
        _tokenIdCounter = 0;
        _transferOwnership(initialOwner);
    }

    function name() public view virtual override returns (string memory) {
        return super.name();
    }

    function symbol() public view virtual override returns (string memory) {
        return super.symbol();
    }

    function mint(address to) external onlyOwner returns (uint256) {
        require(_initialized, "Not initialized");
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        _safeMint(to, tokenId);
        return tokenId;
    }

    function setBaseURI(string memory baseURI) external onlyOwner {
        require(_initialized, "Not initialized");
        _baseTokenURI = baseURI;
    }

    function _baseURI() internal view virtual override returns (string memory) {
        return _baseTokenURI;
    }

    function totalSupply() external view returns (uint256) {
        return _tokenIdCounter;
    }
}
