import { Trophy, Medal, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useGetLeaderboard } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Leaderboard() {
  const { data: leaderboard, isLoading } = useGetLeaderboard();

  // Mock data fallback if API fails
  const mockLeaderboard = leaderboard || [
    { rank: 1, username: "CryptoWhale", levelName: "Alpha", xp: 15420, totalProfitPercent: 124.5 },
    { rank: 2, username: "NeonTrader", levelName: "Pro", xp: 12100, totalProfitPercent: 89.2 },
    { rank: 3, username: "SwarmMaster", levelName: "Pro", xp: 10500, totalProfitPercent: 65.8 },
    { rank: 4, username: "DiamondHands", levelName: "Beginner", xp: 4200, totalProfitPercent: 12.4 },
    { rank: 5, username: "PaperHands", levelName: "Beginner", xp: 1200, totalProfitPercent: -5.2 },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <div className="text-center space-y-4 py-8 relative">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-secondary/20 rounded-full blur-[100px] pointer-events-none" />
        <Trophy className="w-16 h-16 text-secondary mx-auto drop-shadow-[0_0_15px_rgba(112,0,255,0.8)]" />
        <h1 className="text-4xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
          Global Rankings
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto">
          Compete with other traders in simulation mode. Earn XP by making profitable trades and interacting with SwarmIQ.
        </p>
      </div>

      <Card className="glass-panel border-primary/20">
        <CardHeader>
          <CardTitle>Top Traders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="w-16 text-center">Rank</TableHead>
                <TableHead>Trader</TableHead>
                <TableHead>Rank Level</TableHead>
                <TableHead className="text-right">Total XP</TableHead>
                <TableHead className="text-right">Profit %</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-6 w-8 mx-auto" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-6 w-16 ml-auto" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-6 w-16 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : (
                mockLeaderboard.map((entry) => (
                  <TableRow key={entry.rank} className="border-border/50 hover:bg-muted/50 transition-colors">
                    <TableCell className="text-center font-display font-bold">
                      {entry.rank === 1 && <Medal className="w-6 h-6 text-yellow-400 mx-auto drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]" />}
                      {entry.rank === 2 && <Medal className="w-6 h-6 text-gray-300 mx-auto drop-shadow-[0_0_5px_rgba(209,213,219,0.5)]" />}
                      {entry.rank === 3 && <Medal className="w-6 h-6 text-amber-700 mx-auto drop-shadow-[0_0_5px_rgba(180,83,9,0.5)]" />}
                      {entry.rank > 3 && <span className="text-muted-foreground">#{entry.rank}</span>}
                    </TableCell>
                    <TableCell className="font-bold text-foreground">
                      {entry.username}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`
                        ${entry.levelName === 'Alpha' ? 'border-secondary text-secondary shadow-[0_0_10px_rgba(112,0,255,0.2)]' : ''}
                        ${entry.levelName === 'Pro' ? 'border-primary text-primary shadow-[0_0_10px_rgba(0,255,159,0.2)]' : ''}
                      `}>
                        {entry.levelName === 'Alpha' && <Star className="w-3 h-3 mr-1" />}
                        {entry.levelName}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-primary font-bold">
                      {entry.xp.toLocaleString()} XP
                    </TableCell>
                    <TableCell className={`text-right font-mono font-bold ${Number(entry.totalProfitPercent) >= 0 ? "text-primary" : "text-destructive"}`}>
                      {Number(entry.totalProfitPercent) > 0 ? "+" : ""}{Number(entry.totalProfitPercent).toFixed(2)}%
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
