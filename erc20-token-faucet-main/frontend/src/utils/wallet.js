import { ethers } from "ethers";

export const connectWallet = async () => {
    if (!window.ethereum) {
        throw new Error("No crypto wallet found. Please install MetaMask.");
    }

    try {
        const accounts = await window.ethereum.request({
            method: "eth_requestAccounts",
        });
        return accounts[0];
    } catch (error) {
        throw new Error(error.message);
    }
};

export const listenToAccountChanges = (callback) => {
    if (window.ethereum) {
        window.ethereum.on("accountsChanged", (accounts) => {
            callback(accounts.length > 0 ? accounts[0] : null);
        });
    }
};

export const listenToChainChanges = (callback) => {
    if (window.ethereum) {
        window.ethereum.on("chainChanged", () => {
            callback();
            // Recommended to reload the page on chain change, 
            // but we can handle it gracefully.
            window.location.reload();
        });
    }
};

export const switchNetwork = async () => {
    if (!window.ethereum) throw new Error("No crypto wallet found");

    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0xaa36a7' }], // Sepolia Chain ID
        });
    } catch (error) {
        // This error code indicates that the chain has not been added to MetaMask.
        if (error.code === 4902) {
            throw new Error("Sepolia network is not added to your MetaMask!");
        }
        throw error;
    }
};
