const {
    time,
    loadFixture,
} = require("@nomicfoundation/hardhat-toolbox/network-helpers");
const { anyValue } = require("@nomicfoundation/hardhat-chai-matchers/withArgs");
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TokenFaucet", function () {
    const FAUCET_AMOUNT = ethers.parseEther("100");
    const MAX_CLAIM_AMOUNT = ethers.parseEther("1000");
    const COOLDOWN_TIME = 24 * 60 * 60; // 24 hours

    async function deployFaucetFixture() {
        const [deployer, user1, user2] = await ethers.getSigners();

        // Deploy Token
        const Token = await ethers.getContractFactory("FaucetToken");
        const token = await Token.deploy();

        // Deploy Faucet
        const Faucet = await ethers.getContractFactory("TokenFaucet");
        const faucet = await Faucet.deploy(await token.getAddress());

        // Grant minting role to Faucet
        await token.setMinter(await faucet.getAddress());

        return { token, faucet, deployer, user1, user2 };
    }

    describe("Deployment", function () {
        it("Should set the right owner", async function () {
            const { faucet, deployer } = await loadFixture(deployFaucetFixture);
            expect(await faucet.admin()).to.equal(deployer.address);
        });

        it("Should set the correct token address", async function () {
            const { faucet, token } = await loadFixture(deployFaucetFixture);
            expect(await faucet.token()).to.equal(await token.getAddress());
        });

        it("Should not be paused initially", async function () {
            const { faucet } = await loadFixture(deployFaucetFixture);
            expect(await faucet.isPaused()).to.equal(false);
        });
    });

    describe("Requesting Tokens", function () {
        it("Should allow a user to claim tokens", async function () {
            const { faucet, token, user1 } = await loadFixture(deployFaucetFixture);

            await expect(faucet.connect(user1).requestTokens())
                .to.emit(faucet, "TokensClaimed")
                .withArgs(user1.address, FAUCET_AMOUNT, anyValue); // timestamp

            expect(await token.balanceOf(user1.address)).to.equal(FAUCET_AMOUNT);
        });

        it("Should revert if claiming within cooldown period", async function () {
            const { faucet, user1 } = await loadFixture(deployFaucetFixture);

            await faucet.connect(user1).requestTokens();

            await expect(
                faucet.connect(user1).requestTokens()
            ).to.be.revertedWith("Cannot claim tokens yet");
        });

        it("Should allow claiming after cooldown period", async function () {
            const { faucet, user1 } = await loadFixture(deployFaucetFixture);

            await faucet.connect(user1).requestTokens();

            // Advance time by 24 hours + 1 second
            await time.increase(COOLDOWN_TIME + 1);

            await expect(faucet.connect(user1).requestTokens()).not.to.be.reverted;
        });

        it("Should enforce lifetime claim limit", async function () {
            const { faucet, user1 } = await loadFixture(deployFaucetFixture);

            // Claim 10 times (1000 tokens)
            for (let i = 0; i < 10; i++) {
                await faucet.connect(user1).requestTokens();
                await time.increase(COOLDOWN_TIME + 1);
            }

            const total = await faucet.totalClaimed(user1.address);
            expect(total).to.equal(MAX_CLAIM_AMOUNT);

            // 11th claim should fail
            await expect(
                faucet.connect(user1).requestTokens()
            ).to.be.revertedWith("Lifetime claim limit reached");
        });

        it("Should fail if faucet is paused", async function () {
            const { faucet, user1, deployer } = await loadFixture(deployFaucetFixture);

            await faucet.connect(deployer).setPaused(true);

            await expect(
                faucet.connect(user1).requestTokens()
            ).to.be.revertedWith("Faucet is paused");
        });
    });

    describe("Admin Functions", function () {
        it("Should allow admin to pause and unpause", async function () {
            const { faucet, deployer } = await loadFixture(deployFaucetFixture);

            await expect(faucet.connect(deployer).setPaused(true))
                .to.emit(faucet, "FaucetPaused")
                .withArgs(true);

            expect(await faucet.isPaused()).to.equal(true);

            await expect(faucet.connect(deployer).setPaused(false))
                .to.emit(faucet, "FaucetPaused")
                .withArgs(false);

            expect(await faucet.isPaused()).to.equal(false);
        });

        it("Should prevent non-admin from pausing", async function () {
            const { faucet, user1 } = await loadFixture(deployFaucetFixture);

            await expect(
                faucet.connect(user1).setPaused(true)
            ).to.be.revertedWith("Caller is not the admin");
        });
    });

    describe("View Functions", function () {
        it("canClaim should return correct status", async function () {
            const { faucet, user1, deployer } = await loadFixture(deployFaucetFixture);

            expect(await faucet.canClaim(user1.address)).to.equal(true);

            await faucet.connect(user1).requestTokens();
            expect(await faucet.canClaim(user1.address)).to.equal(false);

            await time.increase(COOLDOWN_TIME + 1);
            expect(await faucet.canClaim(user1.address)).to.equal(true);

            // Pause
            await faucet.connect(deployer).setPaused(true);
            expect(await faucet.canClaim(user1.address)).to.equal(false);
        });

        it("remainingAllowance should return correct amount", async function () {
            const { faucet, user1 } = await loadFixture(deployFaucetFixture);

            expect(await faucet.remainingAllowance(user1.address)).to.equal(MAX_CLAIM_AMOUNT);

            await faucet.connect(user1).requestTokens();

            expect(await faucet.remainingAllowance(user1.address)).to.equal(MAX_CLAIM_AMOUNT - FAUCET_AMOUNT);
        });
    });
});
