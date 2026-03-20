import { ReactNode, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Activity, LayoutDashboard, MessageSquare, ArrowLeftRight, Trophy, User, Wallet, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

interface AppLayoutProps {
  children: ReactNode;
}

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Trade",     href: "/trade", icon: Activity },
  { name: "Swap",      href: "/swap", icon: ArrowLeftRight },
  { name: "AI Chat",   href: "/chat", icon: MessageSquare },
  { name: "Leaderboard", href: "/leaderboard", icon: Trophy },
  { name: "Profile",   href: "/profile", icon: User },
];

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = value;
    const duration = 1200;
    const step = (end - start) / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setDisplay(end); clearInterval(timer); }
      else setDisplay(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <>{display.toLocaleString()}</>;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();
  const currentPage = navItems.find((n) => n.href === location)?.name ?? "Terminal";

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden selection:bg-primary/30">
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-64 w-[600px] h-[400px] bg-primary/3 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[300px] bg-secondary/4 rounded-full blur-[120px]" />
      </div>

      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-border/50 bg-card/30 backdrop-blur-2xl flex flex-col z-20 h-screen sticky top-0">
        {/* Logo */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-border/40">
          <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-[0_0_16px_rgba(0,255,159,0.4)]">
            <span className="text-primary-foreground font-display font-black text-sm">S</span>
          </div>
          <span className="font-display font-black text-xl tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            SwarmIQ
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto relative">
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
                  <div className={`relative flex items-center gap-3 px-4 py-2.5 rounded-xl transition-colors duration-200 ${
                    isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}>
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

        {/* Bottom stats */}
        <div className="p-3 pb-4 space-y-3">
          <div className="p-3 rounded-xl bg-background/40 border border-border/50 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Portfolio Value</span>
              <span className="text-xs text-primary font-mono">+2.4%</span>
            </div>
            <p className="font-display font-bold text-lg text-foreground">
              $<AnimatedNumber value={10247} />
            </p>
            <div className="flex gap-1 items-center">
              <div className="h-1 flex-1 rounded-full bg-muted overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "65%" }}
                  transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
                  className="h-full bg-primary rounded-full"
                />
              </div>
              <span className="text-xs text-muted-foreground">65%</span>
            </div>
          </div>
          <div className="flex items-center gap-2 px-1">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-xs text-muted-foreground font-mono">SIM MODE</span>
            <span className="ml-auto text-xs text-primary font-bold">Active</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden relative">
        {/* Top bar */}
        <header className="h-16 border-b border-border/40 bg-background/60 backdrop-blur-xl flex items-center justify-between px-6 z-10 flex-shrink-0 sticky top-0">
          <div className="flex items-center gap-3">
            <h2 className="font-semibold text-base text-foreground/90">{currentPage}</h2>
          </div>

          <div className="flex items-center gap-3">
            {/* XP Badge */}
            <motion.div
              whileHover={{ scale: 1.03 }}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/10 border border-secondary/25 cursor-default"
            >
              <Trophy className="w-3.5 h-3.5 text-secondary drop-shadow-[0_0_4px_rgba(112,0,255,0.8)]" />
              <span className="text-xs font-semibold">Lvl 3 Alpha</span>
              <div className="w-16 h-1 bg-muted rounded-full overflow-hidden ml-1">
                <div className="h-full bg-secondary rounded-full" style={{ width: "62%" }} />
              </div>
            </motion.div>

            {/* Wallet */}
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button className="bg-card hover:bg-card/80 text-foreground border border-border hover:border-primary/40 h-9 px-4 shadow-sm transition-all duration-200 gap-2">
                <div className="w-5 h-5 rounded-full bg-primary/20 border border-primary/50 flex items-center justify-center">
                  <Zap className="w-3 h-3 text-primary" />
                </div>
                <span className="font-mono text-xs">0x8F…3a9B</span>
              </Button>
            </motion.div>
          </div>
        </header>

        {/* Page content */}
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
