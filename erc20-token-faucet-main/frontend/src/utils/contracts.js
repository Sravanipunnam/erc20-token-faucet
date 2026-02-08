import { ethers } from "ethers";
import contractAddresses from "./contract-addresses.json";
// We will need to make sure these ABI files exist
import TokenABI from "../artifacts/contracts/Token.sol/FaucetToken.json";
import FaucetABI from "../artifacts/contracts/TokenFaucet.sol/TokenFaucet.json";

// For now, let's assume we copy the artifacts folder to `src/artifacts` 
// similar to Hardhat structure.
// Or we can import them if we configure Vite to allow outside imports (tricky).
// Best to copy them.

export const getContracts = async (signerOrProvider) => {
    let signer;
    let provider;

    if (window.ethereum) {
        provider = new ethers.BrowserProvider(window.ethereum);
        try {
            // If we can get a signer (user connected), use it
            signer = await provider.getSigner();
        } catch (e) {
            // Not connected, use provider for read-only
            signer = provider;
        }
    } else {
        // Fallback for non-browser environments or no wallet
        const rpcUrl = import.meta.env.VITE_RPC_URL || "http://127.0.0.1:8545";
        provider = new ethers.JsonRpcProvider(rpcUrl);
        signer = provider;
    }

    // If a specific signer/provider was passed, use that instead
    if (signerOrProvider) {
        signer = signerOrProvider;
    }

    // Allow loading from environment variables (docker/vite) or fallback to json
    const tokenAddress = import.meta.env.VITE_TOKEN_ADDRESS || contractAddresses.token;
    const faucetAddress = import.meta.env.VITE_FAUCET_ADDRESS || contractAddresses.faucet;

    // IMPORTANT: Validating addresses to prevent "0x" errors
    if (!tokenAddress || !faucetAddress) {
        console.error("Missing contract addresses! Check .env and VITE_ variables.");
    }

    const tokenContract = new ethers.Contract(tokenAddress, TokenABI.abi, signer);
    const faucetContract = new ethers.Contract(faucetAddress, FaucetABI.abi, signer);

    return { tokenContract, faucetContract };
};

export const formatBalance = (balance) => {
    return ethers.formatEther(balance);
};
