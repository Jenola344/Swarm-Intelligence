import { useState, useRef } from "react";
import { Wallet, History, Award, Camera, Save, ExternalLink, Send, Copy, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useWallet } from "@/contexts/WalletContext";
import { useGetUserBadges, useGetTrades } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

const MOCK_BADGES = [
  { id: 1, name: "First Steps",  description: "Earned your first 50 XP", icon: "🌟" },
  { id: 2, name: "Rising Star",  description: "Reached 200 XP",          icon: "⭐" },
];

const MOCK_TRADES = [
  { id: 1, type: "swap", fromToken: "USDT", toToken: "ETH",  fromAmount: 500,  toAmount: 0.1541, createdAt: new Date().toISOString() },
  { id: 2, type: "buy",  fromToken: "USDT", toToken: "BTC",  fromAmount: 1200, toAmount: 0.0176, createdAt: new Date(Date.now() - 86400000).toISOString() },
];

function Avatar({ url, username, size = 24 }: { url?: string | null; username?: string | null; size?: number }) {
  const px = `${size * 4}px`;
  if (url) return <img src={url} alt={username ?? ""} style={{ width: px, height: px }} className="rounded-full object-cover border-2 border-primary/50 shadow-[0_0_20px_rgba(0,255,159,0.2)]" />;
  const initials = (username ?? "?").slice(0, 2).toUpperCase();
  return (
    <div style={{ width: px, height: px }} className="rounded-full bg-primary/15 border-2 border-primary/40 flex items-center justify-center text-3xl font-bold text-primary shadow-[0_0_20px_rgba(0,255,159,0.15)]">
      {initials}
    </div>
  );
}

export default function Profile() {
  const { user, token, updateUser } = useAuth();
  const { address, ethBalance, isConnected, connectWallet, isConnecting, sendEth } = useWallet();
  const { toast } = useToast();

  const { data: badges } = useGetUserBadges({ userId: user?.id ?? 1 });
  const { data: trades, isLoading: isTradesLoading } = useGetTrades({ userId: user?.id ?? 1 });

  const displayBadges = (badges && badges.length > 0) ? badges : MOCK_BADGES;
  const displayTrades = (trades && trades.length > 0) ? trades : MOCK_TRADES;

  const [username, setUsername] = useState(user?.username ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [sendTo, setSendTo] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const xp = user?.xp ?? 0;
  const levelName = user?.levelName ?? "Beginner";
  const xpInLevel = xp % 200;
  const xpProgress = (xpInLevel / 200) * 100;

  const handleSaveProfile = async () => {
    if (!token) return;
    setIsSaving(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ username }),
      });
      if (res.ok) {
        const updated = await res.json();
        updateUser({ username: updated.username });
        toast({ title: "Profile updated" });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ profilePictureUrl: dataUrl }),
      });
      if (res.ok) {
        updateUser({ profilePictureUrl: dataUrl });
        toast({ title: "Profile picture updated" });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async () => {
    if (!sendTo || !sendAmount) return;
    setIsSending(true);
    try {
      const txHash = await sendEth(sendTo, sendAmount);
      toast({ title: "Transaction sent!", description: `Hash: ${txHash.slice(0, 20)}…` });
      setSendTo("");
      setSendAmount("");
    } catch (err: any) {
      toast({ title: "Transaction failed", description: err.message, variant: "destructive" });
    } finally {
      setIsSending(false);
    }
  };

  const copyAddress = async () => {
    if (address) {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto pb-10">
      <h1 className="text-2xl font-display font-black mb-5">Profile</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Identity */}
        <Card className="md:col-span-1 bg-card/60 backdrop-blur border-border/50">
          <CardContent className="pt-6 text-center">
            {/* Avatar */}
            <div className="relative w-fit mx-auto mb-4">
              <Avatar url={user?.profilePictureUrl} username={user?.username} size={24} />
              <button
                onClick={() => fileRef.current?.click()}
                className="absolute bottom-1 right-1 w-7 h-7 rounded-full bg-primary flex items-center justify-center shadow-lg hover:bg-primary/80 transition-colors"
              >
                <Camera className="w-3.5 h-3.5 text-primary-foreground" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </div>

            {/* Username edit */}
            <div className="space-y-2">
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                className="text-center font-bold bg-background/50 border-border/50 focus:border-primary"
              />
              <Button size="sm" onClick={handleSaveProfile} disabled={isSaving} className="w-full h-8 text-xs gap-1.5">
                <Save className="w-3 h-3" /> {isSaving ? "Saving…" : "Save Profile"}
              </Button>
            </div>

            <div className="mt-1 text-xs text-muted-foreground">{user?.email}</div>

            {/* XP */}
            <div className="mt-5 space-y-3 text-left">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Level — <span className={`font-bold ${levelName === "Alpha" ? "text-secondary" : levelName === "Pro" ? "text-primary" : ""}`}>{levelName}</span></span>
                  <span className="font-mono text-primary">{xp} XP</span>
                </div>
                <Progress value={xpProgress} className="h-1.5 bg-muted [&>div]:bg-primary" />
                <p className="text-xs text-right mt-1 text-muted-foreground/60">{xpInLevel} / 200 XP</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-background/50 p-3 rounded-xl border border-border/40 text-center">
                  <p className="text-xs text-muted-foreground">Sim Balance</p>
                  <p className="font-mono font-bold text-sm text-primary">${(user?.simulationBalance ?? 10000).toLocaleString()}</p>
                </div>
                <div className="bg-background/50 p-3 rounded-xl border border-border/40 text-center">
                  <p className="text-xs text-muted-foreground">Trades</p>
                  <p className="font-mono font-bold text-sm">{displayTrades.length}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-5">
          {/* Wallet */}
          <Card className="bg-card/60 backdrop-blur border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Wallet className="w-4 h-4 text-primary" /> Wallet
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!isConnected ? (
                <div className="text-center py-4">
                  <p className="text-muted-foreground text-sm mb-4">Connect MetaMask to see balances and send crypto</p>
                  <Button onClick={connectWallet} disabled={isConnecting} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                    <Wallet className="w-4 h-4" />
                    {isConnecting ? "Connecting…" : "Connect MetaMask"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Address */}
                  <div className="flex items-center gap-2 p-3 bg-background/50 rounded-xl border border-border/40">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    <span className="font-mono text-sm flex-1 truncate">{address}</span>
                    <button onClick={copyAddress} className="text-muted-foreground hover:text-primary transition-colors">
                      {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <a href={`https://etherscan.io/address/${address}`} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>

                  {/* Balance */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 bg-background/50 rounded-xl border border-border/40">
                      <p className="text-xs text-muted-foreground">ETH Balance</p>
                      <p className="font-mono font-bold text-lg text-primary">{ethBalance ?? "0.0000"} ETH</p>
                    </div>
                    <div className="p-3 bg-background/50 rounded-xl border border-border/40">
                      <p className="text-xs text-muted-foreground">Network</p>
                      <p className="font-mono font-bold text-sm">Ethereum</p>
                    </div>
                  </div>

                  {/* Send */}
                  <div className="space-y-2 pt-2 border-t border-border/40">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Send className="w-3 h-3" /> Send ETH
                    </p>
                    <Input
                      placeholder="Recipient address (0x...)"
                      value={sendTo}
                      onChange={(e) => setSendTo(e.target.value)}
                      className="h-9 text-xs font-mono bg-background/50 border-border/50 focus:border-primary"
                    />
                    <div className="flex gap-2">
                      <Input
                        placeholder="Amount (ETH)"
                        type="number"
                        value={sendAmount}
                        onChange={(e) => setSendAmount(e.target.value)}
                        className="h-9 text-sm bg-background/50 border-border/50 focus:border-primary"
                      />
                      <Button
                        onClick={handleSend}
                        disabled={isSending || !sendTo || !sendAmount}
                        className="h-9 bg-primary text-primary-foreground hover:bg-primary/90 px-4"
                      >
                        {isSending ? <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> : "Send"}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">⚠️ Real transaction — requires MetaMask confirmation</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Badges */}
          <Card className="bg-card/60 backdrop-blur border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Award className="w-4 h-4 text-secondary" /> Badges
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {displayBadges.map((badge: any) => (
                  <motion.div
                    key={badge.id}
                    whileHover={{ y: -2 }}
                    className="flex flex-col items-center p-3 bg-background/40 border border-primary/15 rounded-xl hover:border-primary/40 transition-colors"
                  >
                    <span className="text-3xl mb-2">{badge.icon}</span>
                    <p className="font-bold text-xs text-center">{badge.name}</p>
                    <p className="text-xs text-muted-foreground text-center mt-0.5">{badge.description}</p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Trade History */}
      <Card className="bg-card/60 backdrop-blur border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <History className="w-4 h-4" /> Trade History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isTradesLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <div className="space-y-2">
              {displayTrades.map((trade: any) => (
                <div key={trade.id} className="flex items-center justify-between p-3 bg-background/40 border border-border/40 rounded-xl hover:bg-background/60 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${trade.type === "swap" ? "bg-secondary/15 text-secondary" : "bg-primary/15 text-primary"}`}>
                      {trade.type === "swap" ? "🔄" : "📈"}
                    </div>
                    <div>
                      <p className="font-semibold text-xs uppercase">{trade.type} {trade.fromToken} → {trade.toToken}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(trade.createdAt), "MMM d, yyyy · HH:mm")}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xs text-muted-foreground">-{trade.fromAmount} {trade.fromToken}</p>
                    <p className="font-mono text-xs text-primary">+{trade.toAmount} {trade.toToken}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
