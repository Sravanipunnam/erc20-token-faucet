import { useState, useEffect } from 'react';
import { connectWallet, listenToAccountChanges, listenToChainChanges, switchNetwork } from './utils/wallet';
import { getContracts, formatBalance } from './utils/contracts';
import './App.css';

function App() {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState("0");
  const [canClaim, setCanClaim] = useState(false);
  const [allowance, setAllowance] = useState("0");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [nextClaimTime, setNextClaimTime] = useState(null); // In a real app we'd calc this
  const [isWrongNetwork, setIsWrongNetwork] = useState(false);

  // Initial load
  useEffect(() => {
    listenToAccountChanges(setAccount);
    listenToChainChanges(() => window.location.reload());

    // Check if already connected
    if (window.ethereum && window.ethereum.selectedAddress) {
      setAccount(window.ethereum.selectedAddress);
    }
  }, []);

  // Fetch data when account changes
  useEffect(() => {
    if (account) {
      fetchData();
    } else {
      setBalance("0");
      setCanClaim(false);
      setAllowance("0");
    }
  }, [account]);

  const fetchData = async () => {
    try {
      setError("");
      const { tokenContract, faucetContract } = await getContracts();

      // Balance
      console.log("TOKEN ADDRESS USED:", tokenContract.target);
      console.log(
        "TOKEN ABI FUNCTIONS:",
        tokenContract.interface.fragments.map(f => f.name)
      );

      // Debug Network
      const network = await tokenContract.runner.provider.getNetwork();
      console.log("CONNECTED NETWORK:", network.name, "CHAIN ID:", network.chainId.toString());

      if (network.chainId.toString() !== "11155111") {
        setIsWrongNetwork(true);
      } else {
        setIsWrongNetwork(false);
      }

      // Check if code exists at address
      const code = await tokenContract.runner.provider.getCode(tokenContract.target);
      console.log("CODE AT TOKEN ADDRESS:", code === "0x" ? "MISSING (0x)" : "EXISTS (Length: " + code.length + ")");

      const bal = await tokenContract.balanceOf(account);
      setBalance(formatBalance(bal));

      // Can Claim
      try {
        const claimable = await faucetContract.canClaim(account);
        setCanClaim(claimable);
      } catch (e) {
        console.error("Error checking eligibility", e);
      }

      // Allowance
      try {
        const rem = await faucetContract.remainingAllowance(account);
        setAllowance(formatBalance(rem));
      } catch (e) {
        console.error("Error checking allowance", e);
      }

    } catch (e) {
      console.error(e);
      // Don't set global error here to avoid noise, just log
    }
  };

  const handleConnect = async () => {
    try {
      setError("");
      const addr = await connectWallet();
      setAccount(addr);
    } catch (e) {
      setError(e.message);
    }
  };

  const handleSwitchNetwork = async () => {
    try {
      setError("");
      await switchNetwork();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleClaim = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");
      const { faucetContract } = await getContracts();

      const tx = await faucetContract.requestTokens();
      await tx.wait();

      setSuccess("Tokens claimed successfully!");
      fetchData();
    } catch (e) {
      // Parse error message
      let msg = e.message;
      if (msg.includes("Cannot claim tokens yet")) msg = "Cooldown period active. Please wait 24 hours.";
      if (msg.includes("Lifetime claim limit reached")) msg = "You have reached your lifetime claim limit.";
      if (msg.includes("Faucet is paused")) msg = "The faucet is currently paused.";
      if (e.reason) msg = e.reason;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (window.location.pathname === '/health') {
    return <div>OK</div>;
  }

  return (
    <div className="container">
      <h1>ERC-20 Token Faucet</h1>
      <p className="subtitle">Get test tokens for your decentralized application</p>

      {isWrongNetwork && (
        <div className="card" style={{ border: '1px solid var(--color-error)' }}>
          <h3 style={{ color: 'var(--color-error)' }}>Wrong Network Detected</h3>
          <p>You are connected to the wrong network. Please switch to Sepolia.</p>
          <button className="primary" onClick={handleSwitchNetwork}>
            Switch to Sepolia
          </button>
        </div>
      )}

      {!account ? (
        <div className="card">
          <button className="primary" onClick={handleConnect}>Connect Wallet</button>
          {error && <div className="error">{error}</div>}
        </div>
      ) : (
        <div className="dashboard">
          <div className="card">
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">Address</span>
                <span className="stat-value" style={{ fontSize: '1rem' }}>{account.slice(0, 6)}...{account.slice(-4)}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Balance</span>
                <span className="stat-value">{Number(balance).toFixed(2)} FCT</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Lifetime Limit</span>
                <span className="stat-value">{Number(allowance).toFixed(2)} FCT Remaining</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h2>Request Tokens</h2>
            <div style={{ marginBottom: '1rem' }}>
              {canClaim ? (
                <span style={{ color: 'var(--color-success)' }}>Ready to claim</span>
              ) : (
                <span style={{ color: 'var(--color-error)' }}>Cooldown active or Limit reached</span>
              )}
            </div>

            <button
              className="primary"
              onClick={handleClaim}
              disabled={loading || !canClaim}
            >
              {loading ? "Processing..." : "Claim 100 FCT"}
            </button>

            {error && <div className="error">{error}</div>}
            {success && <div className="success">{success}</div>}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
