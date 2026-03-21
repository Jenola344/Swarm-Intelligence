import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Users, Zap, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type Trader = {
  rank: number;
  userId: number;
  username: string;
  xp: number;
  level: number;
  levelName: string;
  totalProfitPercent: number;
  profilePictureUrl?: string;
};

const MOCK_TRADERS: Trader[] = [
  { rank: 1, userId: 1,  username: "CryptoWhale",  xp: 1850, level: 3, levelName: "Alpha",    totalProfitPercent: 124.5 },
  { rank: 2, userId: 2,  username: "NeonTrader",   xp: 1320, level: 3, levelName: "Alpha",    totalProfitPercent: 89.2  },
  { rank: 3, userId: 3,  username: "SwarmMaster",  xp: 980,  level: 2, levelName: "Pro",      totalProfitPercent: 65.8  },
  { rank: 4, userId: 4,  username: "DipHunter99",  xp: 670,  level: 2, levelName: "Pro",      totalProfitPercent: 45.4  },
  { rank: 5, userId: 5,  username: "DiamondHands", xp: 520,  level: 2, levelName: "Pro",      totalProfitPercent: 31.1  },
  { rank: 6, userId: 6,  username: "SatoshiGhost", xp: 380,  level: 2, levelName: "Pro",      totalProfitPercent: 21.3  },
  { rank: 7, userId: 7,  username: "BlockBob",     xp: 240,  level: 1, levelName: "Beginner", totalProfitPercent: 12.4  },
  { rank: 8, userId: 8,  username: "GweiGuzzler",  xp: 180,  level: 1, levelName: "Beginner", totalProfitPercent: 8.7   },
  { rank: 9, userId: 9,  username: "AnonSwarmer",  xp: 90,   level: 1, levelName: "Beginner", totalProfitPercent: -1.2  },
  { rank: 10,userId: 10, username: "NewTrader",    xp: 40,   level: 1, levelName: "Beginner", totalProfitPercent: 0.5   },
];

const LEVEL_COLORS: Record<string, string> = {
  Alpha:    "#7000ff",
  Pro:      "#00FF9F",
  Beginner: "#4488ff",
};

function getBubbleColor(levelName: string, opacity = 1) {
  const hex = LEVEL_COLORS[levelName] ?? "#4488ff";
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${opacity})`;
}

function initials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

type BubbleProps = {
  trader: Trader;
  size: number;
  x: number;
  y: number;
  floatOffset: number;
};

function Bubble({ trader, size, x, y, floatOffset }: BubbleProps) {
  const [hovered, setHovered] = useState(false);
  const color = LEVEL_COLORS[trader.levelName] ?? "#4488ff";

  return (
    <motion.div
      style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size }}
      animate={{ y: [0, floatOffset, 0] }}
      transition={{ repeat: Infinity, duration: 3 + (trader.userId % 3), ease: "easeInOut", delay: trader.userId * 0.3 }}
    >
      <motion.div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        whileHover={{ scale: 1.12 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        style={{
          width: "100%",
          height: "100%",
          borderRadius: "50%",
          background: `radial-gradient(circle at 35% 35%, ${getBubbleColor(trader.levelName, 0.9)}, ${getBubbleColor(trader.levelName, 0.4)})`,
          border: `2px solid ${color}`,
          boxShadow: `0 0 ${size * 0.3}px ${getBubbleColor(trader.levelName, 0.4)}, inset 0 0 ${size * 0.2}px ${getBubbleColor(trader.levelName, 0.2)}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          position: "relative",
        }}
      >
        {trader.profilePictureUrl ? (
          <img
            src={trader.profilePictureUrl}
            alt={trader.username}
            style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
          />
        ) : (
          <span style={{ fontSize: size * 0.3, fontWeight: "bold", color: "white", lineHeight: 1, userSelect: "none" }}>
            {initials(trader.username)}
          </span>
        )}

        {/* Rank badge for top 3 */}
        {trader.rank <= 3 && (
          <div style={{
            position: "absolute",
            top: -6, right: -6,
            width: 20, height: 20,
            borderRadius: "50%",
            background: trader.rank === 1 ? "#facc15" : trader.rank === 2 ? "#94a3b8" : "#b45309",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 10, fontWeight: "bold", color: "#000",
            boxShadow: "0 0 8px rgba(0,0,0,0.5)",
          }}>
            #{trader.rank}
          </div>
        )}

        {/* Tooltip on hover */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 8 }}
              style={{
                position: "absolute",
                bottom: "110%",
                left: "50%",
                transform: "translateX(-50%)",
                background: "rgba(5,5,10,0.95)",
                border: `1px solid ${color}50`,
                borderRadius: 12,
                padding: "8px 14px",
                minWidth: 140,
                pointerEvents: "none",
                zIndex: 100,
                boxShadow: `0 8px 24px rgba(0,0,0,0.6), 0 0 12px ${getBubbleColor(trader.levelName, 0.2)}`,
              }}
            >
              <p style={{ color: "white", fontWeight: "bold", fontSize: 13, marginBottom: 2, whiteSpace: "nowrap" }}>
                {trader.username}
              </p>
              <p style={{ color, fontSize: 11, fontWeight: "bold", fontFamily: "monospace" }}>
                {trader.xp.toLocaleString()} XP
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                <span style={{
                  fontSize: 10, padding: "1px 6px", borderRadius: 6,
                  background: `${getBubbleColor(trader.levelName, 0.2)}`,
                  color, border: `1px solid ${getBubbleColor(trader.levelName, 0.4)}`,
                }}>
                  {trader.levelName}
                </span>
                <span style={{ fontSize: 10, color: trader.totalProfitPercent >= 0 ? "#00FF9F" : "#ff4444" }}>
                  {trader.totalProfitPercent > 0 ? "+" : ""}{trader.totalProfitPercent.toFixed(1)}%
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

export default function LeaderPool() {
  const [traders, setTraders] = useState<Trader[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/gamification/leaderboard");
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json) && json.length >= 3) {
            setTraders(json.slice(0, 15));
            return;
          }
        }
      } catch { /* use mock */ }
      setTraders(MOCK_TRADERS);
    };
    load().finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };
    update();
    const obs = new ResizeObserver(update);
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  const maxXp = traders.length > 0 ? Math.max(...traders.map((t) => t.xp)) : 1;

  // Calculate bubble positions using a spread-out packing algorithm
  const bubbles = traders.map((trader, i) => {
    const normalizedXp = trader.xp / maxXp;
    const minSize = 44;
    const maxSize = 120;
    const size = minSize + normalizedXp * (maxSize - minSize);

    // Horizontal: spread evenly with slight randomness based on userId
    const cols = Math.ceil(Math.sqrt(traders.length));
    const col = i % cols;
    const row = Math.floor(i / cols);
    const padH = 80;
    const padV = 80;
    const colWidth = (dimensions.width - padH * 2) / cols;
    const rowHeight = (dimensions.height - padV * 2) / Math.ceil(traders.length / cols);

    // Higher XP = higher position (lower y)
    const yBase = padV + row * rowHeight + rowHeight / 2;
    const yOffset = normalizedXp * (dimensions.height * 0.25);
    const y = Math.max(size / 2 + 20, Math.min(dimensions.height - size / 2 - 20, yBase - yOffset));
    const x = padH + col * colWidth + colWidth / 2 + (trader.userId % 5 - 2) * 20;

    const floatOffset = 6 + normalizedXp * 10;

    return { trader, size, x, y, floatOffset };
  });

  const totalXp = traders.reduce((s, t) => s + t.xp, 0);

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-4"
      >
        <div>
          <h1 className="text-2xl font-display font-black flex items-center gap-2">
            <Trophy className="w-6 h-6 text-secondary drop-shadow-[0_0_8px_rgba(112,0,255,0.8)]" />
            LeaderPool
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">Higher XP = bigger bubble = higher position</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" /> Traders</p>
            <p className="font-bold font-mono">{traders.length}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Zap className="w-3 h-3 text-primary" /> Total XP</p>
            <p className="font-bold font-mono text-primary">{totalXp.toLocaleString()}</p>
          </div>
        </div>
      </motion.div>

      {/* Legend */}
      <div className="flex items-center gap-4 mb-3">
        {Object.entries(LEVEL_COLORS).map(([level, color]) => (
          <div key={level} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }} />
            <span className="text-xs text-muted-foreground">{level}</span>
          </div>
        ))}
        <span className="text-xs text-muted-foreground ml-2">· Bigger = more XP · Higher = top ranked</span>
      </div>

      {/* Pool container */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        ref={containerRef}
        className="flex-1 relative rounded-2xl bg-card/30 backdrop-blur border border-border/40 overflow-hidden"
        style={{ minHeight: 400 }}
      >
        {/* Grid background */}
        <div className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(0,255,159,0.15) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Surface water effect at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-primary/5 to-transparent pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-8 text-center">
          <span className="text-xs text-muted-foreground/40 mt-2 inline-block">← Top Ranked</span>
        </div>
        <div className="absolute bottom-2 left-0 right-0 h-8 text-center">
          <span className="text-xs text-muted-foreground/40 inline-block">Newcomers →</span>
        </div>

        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          <AnimatePresence>
            {bubbles.map(({ trader, size, x, y, floatOffset }) => (
              <motion.div
                key={trader.userId}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: trader.rank * 0.05, type: "spring", stiffness: 200 }}
              >
                <Bubble trader={trader} size={size} x={x} y={y} floatOffset={floatOffset} />
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </motion.div>

      {/* Bottom legend: top 3 */}
      <div className="mt-3 flex gap-2 flex-wrap">
        {traders.slice(0, 3).map((t) => (
          <div key={t.userId} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card/50 border border-border/40 text-sm">
            <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-black"
              style={{ backgroundColor: LEVEL_COLORS[t.levelName] }}>
              {t.rank}
            </div>
            <span className="font-semibold">{t.username}</span>
            <span className="text-xs font-mono text-primary">{t.xp.toLocaleString()} XP</span>
          </div>
        ))}
      </div>
    </div>
  );
}
