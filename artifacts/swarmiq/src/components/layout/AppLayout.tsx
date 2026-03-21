import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Activity, LayoutDashboard, MessageSquare, ArrowLeftRight, Trophy, User, Zap, LogOut, Wallet, Waves } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useWallet } from "@/contexts/WalletContext";

interface AppLayoutProps { children: ReactNode; }

const navItems = [
  { name: "Dashboard",   href: "/",            icon: LayoutDashboard },
  { name: "Trade",       href: "/trade",        icon: Activity },
  { name: "Swap",        href: "/swap",         icon: ArrowLeftRight },
  { name: "AI Chat",     href: "/chat",         icon: MessageSquare },
  { name: "Leaderboard", href: "/leaderboard",  icon: Trophy },
  { name: "LeaderPool",  href: "/leaderpool",   icon: Waves },
  { name: "Profile",     href: "/profile",      icon: User },
];

const LEVEL_NAMES: Record<number, string> = { 1: "Beginner", 2: "Pro", 3: "Alpha" };

function getLevelColor(levelName: string) {
  if (levelName === "Alpha") return "text-secondary";
  if (levelName === "Pro") return "text-primary";
  return "text-muted-foreground";
}

function Avatar({ url, username, size = 7 }: { url?: string | null; username?: string | null; size?: number }) {
  const sizeClass = `w-${size} h-${size}`;
  if (url) {
    return <img src={url} alt={username ?? ""} className={`${sizeClass} rounded-full object-cover border border-primary/30`} />;
  }
  const initials = (username ?? "?").slice(0, 2).toUpperCase();
  return (
    <div className={`${sizeClass} rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-xs font-bold text-primary`}>
      {initials}
    </div>
  );
}

export function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { address, ethBalance, isConnected, connectWallet, isConnecting } = useWallet();
  const currentPage = navItems.find((n) => n.href === location)?.name ?? "Terminal";
  const levelName = user?.levelName ?? "Beginner";
  const xp = user?.xp ?? 0;
  const nextLevelXp = Math.ceil((xp + 1) / 200) * 200;
  const xpProgress = ((xp % 200) / 200) * 100;

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden selection:bg-primary/30">
      {/* Ambient glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-64 w-[600px] h-[400px] bg-primary/3 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[300px] bg-secondary/4 rounded-full blur-[120px]" />
      </div>

      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-border/50 bg-card/30 backdrop-blur-2xl flex flex-col z-20 h-screen sticky top-0">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-border/40">
          <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-[0_0_16px_rgba(0,255,159,0.4)]">
            <span className="text-primary-foreground font-display font-black text-sm">S</span>
          </div>
          <span className="font-display font-black text-xl tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            SwarmIQ
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto relative">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.name} href={item.href}>
                <div className="relative">
                  {isActive && (
                    <motion.div
                      layoutId="nav-bg"
                      className="absolute inset-0 bg-primary/10 border border-primary/25 rounded-xl"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <div className={`relative flex items-center gap-3 px-4 py-2.5 rounded-xl transition-colors duration-200 ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                    <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "drop-shadow-[0_0_6px_rgba(0,255,159,0.8)]" : ""}`} />
                    <span className="text-sm font-medium">{item.name}</span>
                    {isActive && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute right-3 w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_6px_rgba(0,255,159,0.8)]"
                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      />
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User card */}
        <div className="p-3 pb-4 space-y-2 border-t border-border/40">
          {user && (
            <div className="p-3 rounded-xl bg-background/40 border border-border/50 space-y-2">
              <div className="flex items-center gap-2">
                <Avatar url={user.profilePictureUrl} username={user.username} size={7} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">{user.username ?? user.email}</p>
                  <p className={`text-xs font-mono ${getLevelColor(levelName)}`}>{levelName} · {xp} XP</p>
                </div>
                <button
                  onClick={logout}
                  className="text-muted-foreground hover:text-destructive transition-colors p-1"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="h-1 bg-muted rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${xpProgress}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full bg-primary rounded-full"
                />
              </div>
              <div className="flex items-center gap-1 justify-between">
                <span className="text-xs text-muted-foreground/60">{xp % 200} / 200 XP</span>
                <span className="text-xs text-muted-foreground/60">SIM MODE</span>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden relative">
        <header className="h-16 border-b border-border/40 bg-background/60 backdrop-blur-xl flex items-center justify-between px-6 z-10 flex-shrink-0 sticky top-0">
          <h2 className="font-semibold text-base text-foreground/90">{currentPage}</h2>

          <div className="flex items-center gap-3">
            {/* Level badge */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/10 border border-secondary/25">
              <Trophy className="w-3.5 h-3.5 text-secondary drop-shadow-[0_0_4px_rgba(112,0,255,0.8)]" />
              <span className="text-xs font-semibold">Lvl {user?.level ?? 1} {levelName}</span>
              <div className="w-12 h-1 bg-muted rounded-full overflow-hidden ml-1">
                <div className="h-full bg-secondary rounded-full transition-all" style={{ width: `${xpProgress}%` }} />
              </div>
            </div>

            {/* Wallet button */}
            {isConnected ? (
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/30 cursor-default"
              >
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="font-mono text-xs text-primary">
                  {address?.slice(0, 6)}…{address?.slice(-4)}
                </span>
                {ethBalance && (
                  <span className="text-xs text-muted-foreground border-l border-border pl-2">{ethBalance} ETH</span>
                )}
              </motion.div>
            ) : (
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  onClick={connectWallet}
                  disabled={isConnecting}
                  className="bg-card hover:bg-card/80 text-foreground border border-border hover:border-primary/40 h-9 px-4 shadow-sm transition-all duration-200 gap-2"
                >
                  <Wallet className="w-4 h-4" />
                  <span className="text-xs">{isConnecting ? "Connecting…" : "Connect Wallet"}</span>
                </Button>
              </motion.div>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 relative z-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
