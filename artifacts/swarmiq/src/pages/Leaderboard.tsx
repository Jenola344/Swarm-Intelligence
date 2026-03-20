import { useEffect, useState } from "react";
import { Trophy, Crown, Flame, Medal, Star, ChevronUp, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

type Entry = {
  rank: number;
  username: string;
  levelName: string;
  xp: number;
  totalProfitPercent: number;
  change?: number;
};

const MOCK_LEADERBOARD: Entry[] = [
  { rank: 1, username: "CryptoWhale",   levelName: "Alpha",    xp: 15420, totalProfitPercent: 124.5, change: 0 },
  { rank: 2, username: "NeonTrader",    levelName: "Alpha",    xp: 12100, totalProfitPercent: 89.2,  change: 1 },
  { rank: 3, username: "SwarmMaster",   levelName: "Pro",      xp: 10500, totalProfitPercent: 65.8,  change: -1 },
  { rank: 4, username: "DiamondHands",  levelName: "Pro",      xp: 8200,  totalProfitPercent: 45.4,  change: 2 },
  { rank: 5, username: "SolanaVibing",  levelName: "Pro",      xp: 6900,  totalProfitPercent: 31.1,  change: 0 },
  { rank: 6, username: "BlockchainBob", levelName: "Beginner", xp: 4200,  totalProfitPercent: 12.4,  change: -2 },
  { rank: 7, username: "GweiGuzzler",   levelName: "Beginner", xp: 2800,  totalProfitPercent: 5.9,   change: 1 },
  { rank: 8, username: "AnonSwarmer",   levelName: "Beginner", xp: 1200,  totalProfitPercent: -5.2,  change: 0 },
];

const levelStyle: Record<string, string> = {
  Alpha:    "border-secondary text-secondary shadow-[0_0_12px_rgba(112,0,255,0.2)]",
  Pro:      "border-primary text-primary shadow-[0_0_12px_rgba(0,255,159,0.15)]",
  Beginner: "border-border text-muted-foreground",
};

const podiumConfig = [
  { rank: 1, height: "h-32", icon: Crown, color: "text-yellow-400", bg: "from-yellow-400/10", border: "border-yellow-400/30", glow: "shadow-[0_0_30px_rgba(250,204,21,0.2)]" },
  { rank: 2, height: "h-24", icon: Medal, color: "text-slate-300",  bg: "from-slate-300/10",  border: "border-slate-300/30",  glow: "shadow-[0_0_20px_rgba(148,163,184,0.15)]" },
  { rank: 3, height: "h-20", icon: Medal, color: "text-amber-600",  bg: "from-amber-600/10",  border: "border-amber-600/30",  glow: "shadow-[0_0_20px_rgba(217,119,6,0.15)]" },
];

function Podium({ entries }: { entries: Entry[] }) {
  const top3 = [entries[1], entries[0], entries[2]].filter(Boolean);
  const rankOrder = [2, 1, 3];

  return (
    <div className="flex items-end justify-center gap-4 py-6 pb-0">
      {top3.map((entry, i) => {
        const config = podiumConfig.find((c) => c.rank === rankOrder[i])!;
        const Icon = config.icon;
        return (
          <motion.div
            key={entry.rank}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.12, duration: 0.4, type: "spring", stiffness: 200 }}
            className="flex flex-col items-center gap-2 flex-1 max-w-[140px]"
          >
            <Icon className={`w-6 h-6 ${config.color}`} />
            <p className="font-bold text-sm text-center truncate max-w-full px-1">{entry.username}</p>
            <p className={`text-xs font-mono ${config.color}`}>{entry.xp.toLocaleString()} XP</p>
            <div className={`w-full ${config.height} rounded-t-xl bg-gradient-to-b ${config.bg} to-transparent border-t border-x ${config.border} ${config.glow} flex items-start justify-center pt-2`}>
              <span className={`text-2xl font-display font-black ${config.color}`}>#{entry.rank}</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

export default function Leaderboard() {
  const [data, setData] = useState<Entry[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/gamification/leaderboard");
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json) && json.length >= 5) {
            setData(json);
            return;
          }
        }
      } catch { /* fallback */ }
      // fallback with animation delay
      setTimeout(() => setData(MOCK_LEADERBOARD), 600);
    };
    load().finally(() => setIsLoading(false));
  }, []);

  const maxXp = data ? Math.max(...data.map((e) => e.xp)) : 1;

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3 pt-4 relative"
      >
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-40 bg-secondary/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="flex items-center justify-center gap-2">
          <Trophy className="w-8 h-8 text-secondary drop-shadow-[0_0_12px_rgba(112,0,255,0.8)]" />
          <h1 className="text-4xl font-display font-black bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-primary">
            Leaderboard
          </h1>
        </div>
        <p className="text-muted-foreground text-sm max-w-md mx-auto">
          Compete with traders globally. Earn XP through swaps, profitable trades, and AI interactions.
        </p>
        <div className="flex justify-center gap-6 pt-2">
          {[
            { icon: Flame, label: "Daily Active", val: "247" },
            { icon: TrendingUp, label: "Top Profit", val: "+124.5%" },
            { icon: Star, label: "Total XP", val: "60.6K" },
          ].map(({ icon: Icon, label, val }) => (
            <div key={label} className="text-center">
              <Icon className="w-4 h-4 text-primary mx-auto mb-1" />
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="font-bold text-sm">{val}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Podium */}
      {data && data.length >= 3 && <Podium entries={data.slice(0, 3)} />}

      {/* Table */}
      <Card className="bg-card/60 backdrop-blur-md border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-muted-foreground">All Traders</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-0 divide-y divide-border/40">
            {isLoading || !data
              ? Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 px-6 py-4">
                    <Skeleton className="h-5 w-8 rounded" />
                    <Skeleton className="h-5 w-32 rounded" />
                    <Skeleton className="h-5 w-20 rounded ml-auto" />
                    <Skeleton className="h-5 w-16 rounded" />
                  </div>
                ))
              : data.map((entry, idx) => {
                  const isTop3 = entry.rank <= 3;
                  return (
                    <motion.div
                      key={entry.rank}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`flex items-center gap-4 px-6 py-4 hover:bg-muted/30 transition-colors ${isTop3 ? "bg-primary/3" : ""}`}
                    >
                      {/* Rank */}
                      <div className="w-8 text-center flex-shrink-0">
                        {entry.rank === 1 && <Crown className="w-5 h-5 text-yellow-400 mx-auto drop-shadow-[0_0_5px_rgba(250,204,21,0.6)]" />}
                        {entry.rank === 2 && <Medal className="w-5 h-5 text-slate-300 mx-auto" />}
                        {entry.rank === 3 && <Medal className="w-5 h-5 text-amber-600 mx-auto" />}
                        {entry.rank > 3 && <span className="text-muted-foreground font-mono text-sm">#{entry.rank}</span>}
                      </div>

                      {/* Change indicator */}
                      <div className="w-5 flex-shrink-0">
                        {entry.change !== undefined && entry.change > 0 && <ChevronUp className="w-4 h-4 text-primary" />}
                        {entry.change !== undefined && entry.change < 0 && <ChevronUp className="w-4 h-4 text-destructive rotate-180" />}
                        {entry.change === 0 && <span className="text-muted-foreground text-xs">—</span>}
                      </div>

                      {/* Name + XP bar */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className={`font-semibold text-sm truncate ${isTop3 ? "text-foreground" : "text-foreground/80"}`}>
                            {entry.username}
                          </p>
                          <span className="text-xs font-mono text-primary ml-2 flex-shrink-0">
                            {entry.xp.toLocaleString()} XP
                          </span>
                        </div>
                        <div className="h-1 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(entry.xp / maxXp) * 100}%` }}
                            transition={{ delay: idx * 0.05 + 0.2, duration: 0.6, ease: "easeOut" }}
                            className={`h-full rounded-full ${isTop3 ? "bg-primary shadow-[0_0_6px_rgba(0,255,159,0.6)]" : "bg-primary/40"}`}
                          />
                        </div>
                      </div>

                      {/* Level badge */}
                      <Badge variant="outline" className={`text-xs flex-shrink-0 ${levelStyle[entry.levelName] ?? "border-border"}`}>
                        {entry.levelName === "Alpha" && <Star className="w-3 h-3 mr-1" />}
                        {entry.levelName}
                      </Badge>

                      {/* Profit */}
                      <div className={`text-right font-mono text-sm font-bold w-16 flex-shrink-0 ${
                        entry.totalProfitPercent >= 0 ? "text-primary" : "text-destructive"
                      }`}>
                        {entry.totalProfitPercent > 0 ? "+" : ""}{entry.totalProfitPercent.toFixed(1)}%
                      </div>
                    </motion.div>
                  );
                })}
          </div>
        </CardContent>
      </Card>

      {/* Your Position */}
      <AnimatePresence>
        {data && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-secondary/5 border border-secondary/20 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-secondary/15 border border-secondary/30 flex items-center justify-center">
                <Star className="w-4 h-4 text-secondary" />
              </div>
              <div>
                <p className="font-semibold text-sm">Your Ranking</p>
                <p className="text-xs text-muted-foreground">Keep earning XP to climb the leaderboard</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-secondary">#—</p>
              <p className="text-xs text-muted-foreground">0 XP</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
