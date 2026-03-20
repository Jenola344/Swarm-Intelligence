import { Link } from "wouter";
import { ArrowRight, TrendingUp, TrendingDown, Bot, Coins, Zap, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useGetMarketPrices, useGetUserProfile } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const MOCK_TOKENS = [
  { symbol: "BTC",  price: 67834.12, change24h: 2.4,  signal: "bullish" },
  { symbol: "ETH",  price: 3247.82,  change24h: 5.2,  signal: "bullish" },
  { symbol: "SOL",  price: 178.34,   change24h: -1.2, signal: "bearish" },
  { symbol: "AVAX", price: 38.92,    change24h: 0.5,  signal: "neutral" },
];

const QUICK_ACTIONS = [
  { href: "/swap",  icon: "🔄", label: "Swap Tokens",      sub: "Earn +10 XP per swap",   border: "hover:border-primary/60" },
  { href: "/chat",  icon: "🤖", label: "AI Assistant",     sub: "Live trading signals",    border: "hover:border-secondary/60" },
  { href: "/trade", icon: "📈", label: "Trade Terminal",   sub: "Earn +20 XP per trade",  border: "hover:border-primary/60" },
];

const stagger = {
  container: { animate: { transition: { staggerChildren: 0.07 } } },
  item: {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  },
};

function AnimatedDollar({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const target = value;
    const duration = 1000;
    const steps = 40;
    const increment = target / steps;
    let current = 0;
    let count = 0;
    const id = setInterval(() => {
      current += increment;
      count++;
      if (count >= steps) { setDisplay(target); clearInterval(id); }
      else setDisplay(Math.floor(current));
    }, duration / steps);
    return () => clearInterval(id);
  }, [value]);
  return <>${display.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</>;
}

export default function Dashboard() {
  const { data: profile, isLoading: isProfileLoading } = useGetUserProfile({ walletAddress: "0x8F...3a9B" });
  const { data: markets, isLoading: isMarketsLoading } = useGetMarketPrices();
  const displayTokens = markets?.slice(0, 4) ?? MOCK_TOKENS;
  const balance = profile?.simulationBalance ?? 10247.35;
  const xp = profile?.xp ?? 0;
  const levelName = profile?.levelName ?? "Beginner";
  const profit = profile?.totalProfitPercent ?? 2.47;

  return (
    <motion.div
      variants={stagger.container}
      initial="initial"
      animate="animate"
      className="space-y-6 max-w-7xl mx-auto pb-10"
    >
      {/* Hero header */}
      <motion.div variants={stagger.item} className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h1 className="text-2xl font-black mb-1">
            Good morning, Swarmer <span className="text-primary">⚡</span>
          </h1>
          <p className="text-muted-foreground text-sm">Markets are moving. Your AI agent is watching.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/chat">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 gap-2 shadow-lg shadow-primary/20">
              <Bot className="w-4 h-4" /> Ask AI
            </Button>
          </Link>
          <Link href="/swap">
            <Button variant="outline" className="h-9 hover:border-primary/50">Quick Swap</Button>
          </Link>
        </div>
      </motion.div>

      {/* Top row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Portfolio */}
        <motion.div variants={stagger.item} className="md:col-span-2">
          <Card className="border-primary/20 relative overflow-hidden bg-card/60 backdrop-blur-md h-full">
            <div className="absolute -right-16 -top-16 w-64 h-64 bg-primary/8 rounded-full blur-[80px] pointer-events-none" />
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Coins className="w-4 h-4 text-primary" /> Simulation Portfolio
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isProfileLoading ? (
                <Skeleton className="h-12 w-48 mb-4" />
              ) : (
                <div className="flex items-end gap-4 mb-5">
                  <span className="text-5xl font-display font-black tracking-tight">
                    <AnimatedDollar value={balance} />
                  </span>
                  <span className={`text-sm font-semibold flex items-center gap-1 mb-1.5 ${profit >= 0 ? "text-primary" : "text-destructive"}`}>
                    {profit >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    {profit >= 0 ? "+" : ""}{profit.toFixed(2)}%
                  </span>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Level Progress — <span className="text-foreground font-semibold">{levelName}</span></span>
                  <span className="font-mono text-primary">{xp} XP</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(xp % 200) / 200 * 100}%` }}
                    transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
                    className="h-full bg-primary rounded-full shadow-[0_0_6px_rgba(0,255,159,0.5)]"
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground/60">
                  <span>{xp % 200} / 200 XP to next level</span>
                  <span>💎 {levelName === "Alpha" ? "Max level" : `${200 - (xp % 200)} XP remaining`}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-5">
                {[
                  { label: "24h PnL", val: "+$247.35", color: "text-primary" },
                  { label: "Win Rate", val: "68.5%", color: "text-foreground" },
                  { label: "Total Trades", val: "12", color: "text-foreground" },
                ].map(({ label, val, color }) => (
                  <div key={label} className="bg-background/40 rounded-lg p-3 border border-border/40">
                    <p className="text-xs text-muted-foreground mb-1">{label}</p>
                    <p className={`font-mono font-bold text-sm ${color}`}>{val}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Signal */}
        <motion.div variants={stagger.item}>
          <Card className="border-secondary/25 relative overflow-hidden bg-card/60 backdrop-blur-md h-full group hover:border-secondary/50 transition-all duration-300">
            <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-secondary/10 rounded-full blur-[60px] pointer-events-none" />
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Bot className="w-4 h-4 text-primary" /> AI Alpha Signal
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 rounded-xl bg-background/50 border border-primary/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold">ETH/USD</span>
                  <Badge className="bg-primary/15 text-primary border-primary/40 text-xs">BULLISH</Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Unusual options flow detected. 4H accumulation forming. RSI at 58 — room to run.
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Confidence</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "82%" }}
                        transition={{ delay: 0.6, duration: 0.6 }}
                        className="h-full bg-primary rounded-full"
                      />
                    </div>
                    <span className="text-xs font-mono text-primary">82%</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Link href="/trade" className="block">
                  <Button className="w-full h-9 text-sm bg-primary/10 text-primary hover:bg-primary/20 border border-primary/30 gap-2">
                    Trade ETH <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
                <Link href="/chat" className="block">
                  <Button variant="outline" className="w-full h-9 text-sm hover:border-secondary/50 gap-2">
                    <Bot className="w-3.5 h-3.5" /> Ask AI
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Live Markets */}
      <motion.div variants={stagger.item}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" /> Live Markets
          </h2>
          <Link href="/trade">
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground gap-1">
              Terminal <ArrowRight className="w-3 h-3" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {isMarketsLoading
            ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)
            : displayTokens.map((token, i) => (
                <motion.div
                  key={token.symbol}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{ y: -2 }}
                >
                  <Card className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/30 transition-all duration-200 cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <span className="font-bold text-sm">{token.symbol}</span>
                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${
                          token.signal === "bullish" ? "border-primary/40 text-primary" :
                          token.signal === "bearish" ? "border-destructive/40 text-destructive" :
                          "border-border text-muted-foreground"
                        }`}>
                          {token.signal.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="font-mono font-bold text-base">
                        ${token.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <p className={`text-xs font-mono mt-0.5 flex items-center gap-1 ${token.change24h >= 0 ? "text-primary" : "text-destructive"}`}>
                        {token.change24h >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {token.change24h >= 0 ? "+" : ""}{token.change24h.toFixed(2)}%
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={stagger.item}>
        <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4 text-primary" /> Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {QUICK_ACTIONS.map(({ href, icon, label, sub, border }) => (
            <Link key={href} href={href}>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Card className={`border-border/50 cursor-pointer transition-all duration-200 ${border} group`}>
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/8 border border-primary/20 flex items-center justify-center text-lg group-hover:bg-primary/15 transition-colors">
                      {icon}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{label}</p>
                      <p className="text-xs text-muted-foreground">{sub}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground/50 group-hover:text-primary ml-auto transition-colors" />
                  </CardContent>
                </Card>
              </motion.div>
            </Link>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
