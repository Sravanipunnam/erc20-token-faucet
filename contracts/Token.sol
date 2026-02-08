// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract FaucetToken is ERC20, Ownable {
    uint256 public constant MAX_SUPPLY = 1_000_000 * 10**18; // 1 Million tokens

    constructor() ERC20("Faucet Token", "FCT") Ownable(msg.sender) {
        // Initial mint to deployer if needed, or just let faucet mint.
        // For this task, "Only the faucet contract can mint new tokens".
        // So we will transfer ownership to the faucet after deployment, or have a specific mint role.
        // A simple way is to use Ownable and transfer ownership to the faucet contract,
        // or have a "minter" variable.
        // Requirement: "Grant minting role to faucet address in constructor" -> slightly contradictory with "deploy Faucet with token address".
        // If Faucet needs Token address, Token must be deployed first.
        // So Token constructor cannot know Faucet address yet.
        // Solution: Deploy Token, Deploy Faucet, Call token.setMinter(faucet).
    }

    // Role-based access control for minting would be better, but we can stick to a simple address check.
    address public minter;

    function setMinter(address _minter) external onlyOwner {
        minter = _minter;
    }

    function mint(address to, uint256 amount) external {
        require(msg.sender == minter, "Caller is not the minter");
        require(totalSupply() + amount <= MAX_SUPPLY, "Max supply exceeded");
        _mint(to, amount);
    }
}
