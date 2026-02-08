const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    console.log("Starting deployment...");

    const [deployer] = await hre.ethers.getSigners();
    if (!deployer) {
        throw new Error("No deployer account found. Please check your .env file and ensure PRIVATE_KEY is set.");
    }
    console.log("Deploying contracts with the account:", deployer.address);

    // 1. Deploy Token contract
    const FaucetToken = await hre.ethers.getContractFactory("FaucetToken");
    const token = await FaucetToken.deploy();
    await token.waitForDeployment();
    const tokenAddress = await token.getAddress();
    console.log("FaucetToken deployed to:", tokenAddress);

    // 2. Deploy TokenFaucet contract
    const TokenFaucet = await hre.ethers.getContractFactory("TokenFaucet");
    const faucet = await TokenFaucet.deploy(tokenAddress);
    await faucet.waitForDeployment();
    const faucetAddress = await faucet.getAddress();
    console.log("TokenFaucet deployed to:", faucetAddress);

    // 3. Grant minting role to faucet
    console.log("Granting minter role to faucet...");
    const tx = await token.setMinter(faucetAddress);
    await tx.wait();
    console.log("Minter role granted");

    // 4. Save addresses for frontend
    const contractsDir = path.join(__dirname, "..", "frontend", "src", "utils");
    if (!fs.existsSync(contractsDir)) {
        fs.mkdirSync(contractsDir, { recursive: true });
    }

    const addresses = {
        token: tokenAddress,
        faucet: faucetAddress,
    };

    fs.writeFileSync(
        path.join(contractsDir, "contract-addresses.json"),
        JSON.stringify(addresses, null, 2)
    );
    console.log("Addresses saved to frontend/src/utils/contract-addresses.json");

    // 5. Verify on Etherscan (only if network is sepolia)
    if (hre.network.name === "sepolia" && process.env.ETHERSCAN_API_KEY) {
        console.log("Waiting for block confirmations...");
        await token.deploymentTransaction().wait(5);
        await faucet.deploymentTransaction().wait(5);

        console.log("Verifying Token...");
        await hre.run("verify:verify", {
            address: tokenAddress,
            constructorArguments: [],
        });

        console.log("Verifying Faucet...");
        await hre.run("verify:verify", {
            address: faucetAddress,
            constructorArguments: [tokenAddress],
        });
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
