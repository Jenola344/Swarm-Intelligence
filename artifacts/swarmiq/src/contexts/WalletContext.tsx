import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { ethers } from "ethers";
import { useAuth } from "./AuthContext";

type WalletCtx = {
  address: string | null;
  ethBalance: string | null;
  isConnecting: boolean;
  isConnected: boolean;
  chainId: number | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  sendEth: (to: string, amount: string) => Promise<string>;
  provider: ethers.BrowserProvider | null;
};

const WalletContext = createContext<WalletCtx | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [ethBalance, setEthBalance] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [chainId, setChainId] = useState<number | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const { token, updateUser } = useAuth();

  // Auto-reconnect if MetaMask is already connected
  useEffect(() => {
    const tryReconnect = async () => {
      if (!window.ethereum) return;
      try {
        const accounts: string[] = await window.ethereum.request({ method: "eth_accounts" });
        if (accounts.length > 0) {
          const prov = new ethers.BrowserProvider(window.ethereum);
          const network = await prov.getNetwork();
          const balance = await prov.getBalance(accounts[0]);
          setProvider(prov);
          setAddress(accounts[0]);
          setChainId(Number(network.chainId));
          setEthBalance(parseFloat(ethers.formatEther(balance)).toFixed(4));
        }
      } catch { /* ignore */ }
    };
    tryReconnect();
  }, []);

  // Listen for account/chain changes
  useEffect(() => {
    if (!window.ethereum) return;
    const onAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) disconnectWallet();
      else setAddress(accounts[0]);
    };
    const onChainChanged = () => window.location.reload();
    window.ethereum.on("accountsChanged", onAccountsChanged);
    window.ethereum.on("chainChanged", onChainChanged);
    return () => {
      window.ethereum?.removeListener("accountsChanged", onAccountsChanged);
      window.ethereum?.removeListener("chainChanged", onChainChanged);
    };
  }, []);

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      window.open("https://metamask.io/download/", "_blank");
      throw new Error("MetaMask is not installed. Please install it to connect your wallet.");
    }
    setIsConnecting(true);
    try {
      const prov = new ethers.BrowserProvider(window.ethereum);
      await prov.send("eth_requestAccounts", []);
      const signer = await prov.getSigner();
      const addr = await signer.getAddress();
      const network = await prov.getNetwork();
      const balance = await prov.getBalance(addr);

      setProvider(prov);
      setAddress(addr);
      setChainId(Number(network.chainId));
      setEthBalance(parseFloat(ethers.formatEther(balance)).toFixed(4));

      // Save wallet address to user profile
      if (token) {
        const res = await fetch("/api/auth/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ walletAddress: addr }),
        });
        if (res.ok) {
          updateUser({ walletAddress: addr });
        }
      }
    } finally {
      setIsConnecting(false);
    }
  }, [token, updateUser]);

  const disconnectWallet = useCallback(() => {
    setAddress(null);
    setEthBalance(null);
    setProvider(null);
    setChainId(null);
  }, []);

  const sendEth = useCallback(async (to: string, amount: string): Promise<string> => {
    if (!provider) throw new Error("Wallet not connected");
    if (!ethers.isAddress(to)) throw new Error("Invalid recipient address");
    const signer = await provider.getSigner();
    const tx = await signer.sendTransaction({
      to,
      value: ethers.parseEther(amount),
    });
    await tx.wait();
    // Refresh balance
    const addr = await signer.getAddress();
    const balance = await provider.getBalance(addr);
    setEthBalance(parseFloat(ethers.formatEther(balance)).toFixed(4));
    return tx.hash;
  }, [provider]);

  return (
    <WalletContext.Provider value={{
      address,
      ethBalance,
      isConnecting,
      isConnected: !!address,
      chainId,
      connectWallet,
      disconnectWallet,
      sendEth,
      provider,
    }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}

// Extend Window type for MetaMask
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
    };
  }
}
