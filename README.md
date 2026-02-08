# Full-Stack ERC-20 Token Faucet DApp with Rate Limiting

## 1. Project Overview
This project is a complete decentralized application (DApp) deployed on the Sepolia testnet that acts as an ERC-20 token faucet. It addresses the problem of distributing test tokens in a controlled manner, preventing abuse through a rate-limiting mechanism. The faucet enforces a 24-hour cooldown period per address and a maximum lifetime claim limit, ensuring sustainable token distribution for testing purposes.

## 2. Architecture Overview
The system architecture consists of three main components:
*   **Smart Contracts**: Deployed on the Sepolia testnet, comprising an ERC-20 Token contract and a Faucet contract. The Faucet contract holds the minting role for the Token.
*   **Frontend**: A React-based web application interacting with the blockchain using ethers.js. It manages user authentication via EIP-1193 wallet providers.
*   **Wallet Integration**: Utilizes MetaMask for transaction signing and account management.

## 3. Smart Contract Design
*   **ERC-20 Token Features**: A standard ERC-20 implementation with minting capabilities restricted to the Faucet contract.
*   **Faucet Logic**: Implements a `claim` function that checks `block.timestamp` to enforce a 24-hour cooldown. It also tracks the total amount claimed by each address against a defined lifetime limit. The contract includes a pause mechanism for emergency stops.
*   **Access Control and Security**: Utilizes role-based access control to ensure only the Faucet contract can mint tokens and only the owner can manage administrative settings.

## 4. Frontend Features
*   **Wallet Connection**: Supports connection via Metamask.
*   **Balance Display**: Shows the user's current token balance and ETH balance.
*   **Cooldown and Allowance Status**: Displays the remaining time until the next claim is possible and the remaining lifetime claim allowance.
*   **Error Handling and User Feedback**: content-aware UI that informs the user of transaction status, network errors, or eligibility issues.

## 5. Evaluation Interface (window.__EVAL__)
The application exposes a programmatic interface attached to the `window` object for automated evaluation:

*   `connectWallet`: Initiates the wallet connection process.
*   `requestTokens`: Initiates the transaction to claim tokens from the faucet.
*   `getBalance`: Returns the current token balance of the connected wallet.
*   `canClaim`: Returns a boolean indicating if the specific address is eligible to claim tokens.
*   `getRemainingAllowance`: Returns the remaining amount of tokens the user is allowed to claim.
*   `getContractAddresses`: Returns an object containing the deployed `token` and `faucet` contract addresses.

## 6. Deployment Details
The application is deployed on the Sepolia testnet.

*   **Token Contract Address**: 0xc2efCf98F755503bDD2b1e0b4f2b5a3aD62c41D0 [Etherscan](https://sepolia.etherscan.io/address/0xc2efCf98F755503bDD2b1e0b4f2b5a3aD62c41D0)
*   **Faucet Contract Address**: 0xE64C9C89DE8EDE9fd27A98Db3FbcEeb6a778b386 [Etherscan](https://sepolia.etherscan.io/address/0xE64C9C89DE8EDE9fd27A98Db3FbcEeb6a778b386)

Configuration is managed via environment variables, with contract addresses injected into the build.

## 7. Running the Project Locally (Docker)
To run the project locally using Docker, follow these steps:

1.  Copy the example environment file to a production environment file:
    ```bash
    cp .env.example .env
    ```
2.  Start the application using Docker Compose:
    ```bash
    docker compose up
    ```
3.  Access the application in your web browser at:
    http://localhost:3000

## 8. Testing Strategy
*   **Smart Contract Testing**: Unit tests verify the token mechanics, access control, and faucet limits.
*   **Cooldown Testing**: Testing involves manipulating the blockchain time (time travel) to verify that the 24-hour cooldown resets correctly.
*   **Frontend Manual Testing**: Verification involves connecting a wallet, performing a claim, and verifying the UI updates for balance and cooldown status.

## 9. Security Considerations
*   **Reentrancy Protection**: Critical functions are protected against reentrancy attacks using standard storage locking patterns.
*   **Access Control**: Strict ownership models ensure only authorized roles can mint tokens or modify faucet parameters.
*   **On-chain Enforcement**: Rate limits and allowances are enforced by the smart contract logic, not just the frontend, making the rules immutable and tamper-proof.

## 10. Screenshots
Screenshots of the application implementation are available in the `screenshots/` directory.

## 11. Known Limitations & Future Improvements
*   The application currently relies on a single testnet (Sepolia).
*   Future improvements could include multi-chain support and integration with Sybil resistance mechanisms (e.g., Gitcoin Passport).
