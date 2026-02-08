import { connectWallet } from "./wallet";
import { getContracts } from "./contracts";
import { ethers } from "ethers";
import contractAddresses from "./contract-addresses.json";

window.__EVAL__ = {
    connectWallet: async () => {
        try {
            const address = await connectWallet();
            return address;
        } catch (e) {
            throw e;
        }
    },

    requestTokens: async () => {
        try {
            const { faucetContract } = await getContracts();
            // Ensure we have a signer
            if (!faucetContract.runner || !faucetContract.runner.sendTransaction) {
                throw new Error("Wallet not connected");
            }
            const tx = await faucetContract.requestTokens();
            await tx.wait(); // Wait for mining? The requirement says "return transaction hash", usually immediately, but "wait for transaction to be mined" is in comments.
            // "Wait for transaction to be mined" -> then return hash.
            return tx.hash;
        } catch (e) {
            throw new Error(e.message);
        }
    },

    getBalance: async (address) => {
        try {
            if (!ethers.isAddress(address)) {
                throw new Error("Invalid Ethereum address");
            }

            const { tokenContract } = await getContracts(); // Read-only is fine
            const balance = await tokenContract.balanceOf(address);
            return balance.toString();
        } catch (e) {
            throw new Error(e.message);
        }
    },

    canClaim: async (address) => {
        try {
            const { faucetContract } = await getContracts();
            return await faucetContract.canClaim(address);
        } catch (e) {
            throw new Error(e.message);
        }
    },

    getRemainingAllowance: async (address) => {
        try {
            const { faucetContract } = await getContracts();
            const allowance = await faucetContract.remainingAllowance(address);
            return allowance.toString();
        } catch (e) {
            throw new Error(e.message);
        }
    },

    getContractAddresses: async () => {
        return contractAddresses;
    }
};
