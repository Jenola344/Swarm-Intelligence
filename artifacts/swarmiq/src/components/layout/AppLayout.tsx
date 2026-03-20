import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Activity, LayoutDashboard, MessageSquare, ArrowLeftRight, Trophy, User, LogOut, Wallet } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface AppLayoutProps {
  children: ReactNode;
}

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Trade", href: "/trade", icon: Activity },
  { name: "Swap", href: "/swap", icon: ArrowLeftRight },
  { name: "AI Chat", href: "/chat", icon: MessageSquare },
  { name: "Leaderboard", href: "/leaderboard", icon: Trophy },
  { name: "Profile", href: "/profile", icon: User },
];

export function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row overflow-hidden selection:bg-primary/30">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-primary/20 bg-card/50 backdrop-blur-xl flex flex-col z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center neon-glow">
            <span className="text-primary-foreground font-display font-bold text-xl">S</span>
          </div>
          <h1 className="font-display font-bold text-2xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
            SwarmIQ
          </h1>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.name} href={item.href} className="block">
                <div
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                    isActive
                      ? "bg-primary/15 text-primary border border-primary/30 shadow-[inset_0_0_20px_rgba(0,255,159,0.1)]"
                      : "text-muted-foreground hover:bg-card hover:text-foreground hover:border-primary/20 border border-transparent"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? "drop-shadow-[0_0_8px_rgba(0,255,159,0.8)]" : ""}`} />
                  <span className="font-medium tracking-wide">{item.name}</span>
                  {isActive && (
                    <motion.div
                      layoutId="active-nav"
                      className="absolute left-0 w-1 h-8 bg-primary rounded-r-md neon-glow"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-auto">
          <div className="glass-panel p-4 rounded-xl flex flex-col items-center text-center space-y-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-secondary/20 rounded-full blur-xl -mr-8 -mt-8" />
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary neon-text">
              SIM MODE
            </Badge>
            <p className="text-xs text-muted-foreground font-mono">Practice trading risk-free with AI.</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <header className="h-16 border-b border-primary/10 bg-background/80 backdrop-blur-md flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4">
            <h2 className="font-display font-semibold text-lg text-foreground/80 hidden md:block">
              {navItems.find((n) => n.href === location)?.name || "Terminal"}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card border border-border">
              <Trophy className="w-4 h-4 text-secondary drop-shadow-[0_0_5px_rgba(112,0,255,0.8)]" />
              <span className="text-sm font-mono font-bold">Lvl 3 Alpha</span>
            </div>
            <Button className="bg-primary/10 text-primary hover:bg-primary/20 border border-primary/50 font-display transition-all duration-300">
              <Wallet className="w-4 h-4 mr-2" />
              0x8F...3a9B
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 relative z-0">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
