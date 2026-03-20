import { Link } from "wouter";
import { ArrowRight, TrendingUp, Cpu, Coins } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useGetMarketPrices, useGetUserProfile } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

const MOCK_TOKENS = [
  { symbol: "BTC", price: 67834.12, change24h: 2.4, signal: "bullish" },
  { symbol: "ETH", price: 3247.82, change24h: 5.2, signal: "bullish" },
  { symbol: "SOL", price: 178.34, change24h: -1.2, signal: "bearish" },
  { symbol: "AVAX", price: 38.92, change24h: 0.5, signal: "neutral" },
];

export default function Dashboard() {
  const { data: profile, isLoading: isProfileLoading } = useGetUserProfile({ walletAddress: "0x8F...3a9B" });
  const { data: markets, isLoading: isMarketsLoading } = useGetMarketPrices();

  const displayTokens = markets?.slice(0, 4) ?? MOCK_TOKENS;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-end">
        <div>
          <h1 className="text-3xl font-bold mb-2">Welcome back, Swarmer</h1>
          <p className="text-muted-foreground">Your AI trading assistant is online and analyzing markets.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/chat">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold">
              <Cpu className="w-4 h-4 mr-2" /> Ask AI
            </Button>
          </Link>
          <Link href="/swap">
            <Button variant="outline">
              Quick Swap
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Portfolio Card */}
        <Card className="border-primary/30 col-span-1 md:col-span-2 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-muted-foreground">
              <Coins className="w-5 h-5 text-primary" /> Simulation Portfolio
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isProfileLoading ? (
              <Skeleton className="h-12 w-48 bg-muted mb-4" />
            ) : (
              <div className="flex items-end gap-4 mb-6">
                <span className="text-5xl font-mono font-bold text-foreground">
                  ${(profile?.simulationBalance ?? 10000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-primary font-medium flex items-center mb-1">
                  <TrendingUp className="w-4 h-4 mr-1" /> +{(profile?.totalProfitPercent ?? 5.2).toFixed(1)}%
                </span>
              </div>
            )}
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">XP Progress — {profile?.levelName ?? "Beginner"}</span>
                <span className="font-mono text-primary">{profile?.xp ?? 0} XP</span>
              </div>
              <Progress value={((profile?.xp ?? 0) % 200) / 200 * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* AI Insight Card */}
        <Card className="border-secondary/30 relative overflow-hidden group hover:border-secondary/60 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-primary" /> AI Alpha Signal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 rounded-lg bg-background/50 border border-border">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-lg">ETH/USD</span>
                <Badge className="bg-primary/20 text-primary border-primary">BULLISH</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Unusual options activity detected. Accumulation pattern forming on 4H chart. 82% confidence.
              </p>
            </div>
            <Link href="/trade" className="block w-full">
              <Button className="w-full" variant="outline">
                Trade ETH <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Market Overview */}
      <div>
        <h2 className="text-xl font-semibold mt-8 mb-4 flex items-center gap-2">
          <TrendingUp className="text-primary w-5 h-5" /> Live Markets
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {isMarketsLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full bg-card rounded-xl" />
            ))
          ) : (
            displayTokens.map((token) => (
              <Card key={token.symbol} className="bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-colors border-border/50">
                <CardContent className="p-4 flex flex-col justify-between h-full">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-bold">{token.symbol}</span>
                    </div>
                    <Badge variant="outline" className={
                      token.signal === 'bullish' ? "border-primary text-primary" :
                      token.signal === 'bearish' ? "border-destructive text-destructive" :
                      "border-muted-foreground text-muted-foreground"
                    }>
                      {token.signal.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-end">
                    <span className="font-mono text-lg">${token.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}</span>
                    <span className={`text-sm ${token.change24h >= 0 ? "text-primary" : "text-destructive"}`}>
                      {token.change24h >= 0 ? "+" : ""}{token.change24h.toFixed(2)}%
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold mt-4 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link href="/swap">
            <Card className="border-primary/20 hover:border-primary/50 cursor-pointer transition-colors group">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20">
                  <span className="text-xl">🔄</span>
                </div>
                <div>
                  <p className="font-semibold">Swap Tokens</p>
                  <p className="text-sm text-muted-foreground">+10 XP per swap</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href="/chat">
            <Card className="border-primary/20 hover:border-primary/50 cursor-pointer transition-colors group">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20">
                  <span className="text-xl">🤖</span>
                </div>
                <div>
                  <p className="font-semibold">Ask AI</p>
                  <p className="text-sm text-muted-foreground">Get trading insights</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href="/trade">
            <Card className="border-primary/20 hover:border-primary/50 cursor-pointer transition-colors group">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20">
                  <span className="text-xl">📈</span>
                </div>
                <div>
                  <p className="font-semibold">Trade</p>
                  <p className="text-sm text-muted-foreground">+20 XP per trade</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
