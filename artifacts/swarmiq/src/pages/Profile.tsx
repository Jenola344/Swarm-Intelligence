import { User, Wallet, Hexagon, History, Award } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useGetUserProfile, useGetUserBadges, useGetTrades } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function Profile() {
  const { data: profile, isLoading: isProfileLoading } = useGetUserProfile({ walletAddress: "0x8F...3a9B" });
  const { data: badges, isLoading: isBadgesLoading } = useGetUserBadges({ userId: profile?.id || 1 });
  const { data: trades, isLoading: isTradesLoading } = useGetTrades({ userId: profile?.id || 1 });

  // Fallback mocks
  const mockBadges = badges || [
    { id: 1, name: "First Trade", description: "Executed your first simulated trade", icon: "badge-alpha.png" },
    { id: 2, name: "Profit Taker", description: "Achieved over 10% profit in one trade", icon: "badge-pro.png" },
  ];

  const mockTrades = trades || [
    { id: 1, type: "swap", fromToken: "USDT", toToken: "ETH", fromAmount: 500, toAmount: 0.15, createdAt: new Date().toISOString() },
    { id: 2, type: "buy", fromToken: "USDT", toToken: "BTC", fromAmount: 1200, toAmount: 0.018, createdAt: new Date(Date.now() - 86400000).toISOString() },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      <h1 className="text-3xl font-display font-bold mb-6">User Profile</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Identity & Stats */}
        <Card className="glass-panel border-primary/20 md:col-span-1">
          <CardContent className="pt-6 text-center">
            <div className="w-24 h-24 mx-auto rounded-full bg-primary/10 border-2 border-primary/50 flex items-center justify-center neon-glow mb-4">
              <User className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-xl font-bold font-display">{profile?.username || "Anon Swarmer"}</h2>
            <div className="flex items-center justify-center gap-2 text-muted-foreground mt-2 bg-background/50 py-1.5 px-3 rounded-full border border-border w-fit mx-auto">
              <Wallet className="w-3 h-3" />
              <span className="text-xs font-mono">{profile?.walletAddress || "0x8F4...3a9B"}</span>
            </div>

            <div className="mt-8 space-y-4 text-left">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Current Level</span>
                  <span className="font-bold text-secondary">{profile?.levelName || "Alpha Trader"}</span>
                </div>
                <Progress value={65} className="h-2 bg-muted [&>div]:bg-secondary" />
                <p className="text-xs text-right mt-1 text-muted-foreground">1,250 / 2,000 XP</p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border">
                <div className="bg-background/50 p-3 rounded-xl border border-border">
                  <p className="text-xs text-muted-foreground">Total Profit</p>
                  <p className="text-lg font-mono font-bold text-primary">+{profile?.totalProfitPercent || 5.2}%</p>
                </div>
                <div className="bg-background/50 p-3 rounded-xl border border-border">
                  <p className="text-xs text-muted-foreground">Trades</p>
                  <p className="text-lg font-mono font-bold">{mockTrades.length}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          {/* Badges */}
          <Card className="glass-panel border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-secondary" /> Earned Badges
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {isBadgesLoading ? (
                  Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)
                ) : (
                  mockBadges.map((badge: any) => (
                    <div key={badge.id} className="flex flex-col items-center p-4 bg-background/50 border border-primary/20 rounded-xl hover:border-primary/50 transition-colors group">
                      <div className="w-16 h-16 mb-3 relative">
                        <img 
                          src={`${import.meta.env.BASE_URL}images/${badge.icon}`} 
                          alt={badge.name}
                          className="w-full h-full object-contain group-hover:scale-110 transition-transform drop-shadow-[0_0_10px_rgba(0,255,159,0.5)]"
                        />
                      </div>
                      <h4 className="font-bold text-sm text-center">{badge.name}</h4>
                      <p className="text-xs text-muted-foreground text-center mt-1">{badge.description}</p>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Trade History */}
          <Card className="glass-panel border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5" /> Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {isTradesLoading ? (
                  <Skeleton className="h-40 w-full" />
                ) : (
                  mockTrades.map((trade: any) => (
                    <div key={trade.id} className="flex items-center justify-between p-4 bg-background/50 border border-border rounded-xl">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-card border border-border flex items-center justify-center">
                          <Hexagon className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-bold uppercase text-sm">
                            {trade.type} {trade.fromToken} → {trade.toToken}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(trade.createdAt), "MMM d, yyyy • HH:mm")}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-bold">
                          -{trade.fromAmount} {trade.fromToken}
                        </p>
                        <p className="font-mono text-primary text-sm">
                          +{trade.toAmount} {trade.toToken}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
