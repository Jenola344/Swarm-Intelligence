import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Activity, BrainCircuit } from "lucide-react";
import { useCreateTrade } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

// Mock historical data for the chart since the API only gives current prices
const mockData = Array.from({ length: 24 }).map((_, i) => ({
  time: `${i}:00`,
  price: 60000 + Math.random() * 5000 + (i * 200),
}));

export default function Trade() {
  const [selectedToken, setSelectedToken] = useState("BTC");
  const { toast } = useToast();
  const createTradeMutation = useCreateTrade();

  const handleAction = (type: "buy" | "sell") => {
    createTradeMutation.mutate({
      data: {
        userId: 1,
        type,
        fromToken: type === "buy" ? "USDT" : selectedToken,
        toToken: type === "buy" ? selectedToken : "USDT",
        fromAmount: 1000, // mock amount
        toAmount: type === "buy" ? 0.015 : 1000,
        priceAtTrade: 64500,
        simulation: true
      }
    }, {
      onSuccess: () => {
        toast({
          title: `Simulated ${type.toUpperCase()}`,
          description: `Successfully executed ${type} order for ${selectedToken}.`,
          className: "bg-primary/10 border-primary"
        });
      }
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold mb-1">Advanced Terminal</h1>
          <div className="flex gap-2 items-center">
            {["BTC", "ETH", "SOL"].map((token) => (
              <Badge 
                key={token}
                variant={selectedToken === token ? "default" : "outline"}
                className={`cursor-pointer ${selectedToken === token ? 'bg-primary text-primary-foreground neon-glow' : 'hover:border-primary/50'}`}
                onClick={() => setSelectedToken(token)}
              >
                {token}/USD
              </Badge>
            ))}
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-3xl font-mono font-bold text-foreground">
            $64,532.20
          </div>
          <div className="text-primary font-medium text-sm">
            +2.4% (24h)
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Chart Area */}
        <Card className="glass-panel border-border/50 col-span-1 lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-2 text-muted-foreground text-sm">
              <Activity className="w-4 h-4" /> Price History (24h)
            </CardTitle>
            <Badge variant="outline" className="border-secondary text-secondary bg-secondary/10">
              <BrainCircuit className="w-3 h-3 mr-1" /> AI Signal: BULLISH
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis 
                    dataKey="time" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12} 
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    domain={['auto', 'auto']} 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `$${val.toLocaleString()}`}
                  />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--primary))' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 8, fill: "hsl(var(--primary))", stroke: "hsl(var(--background))", strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Action Panel */}
        <Card className="glass-panel border-border/50">
          <CardHeader>
            <CardTitle>Trade Execution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Order Type</span>
                <span className="font-medium">Market</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Available</span>
                <span className="font-mono">10,000.00 USDT</span>
              </div>
            </div>

            <div className="space-y-3">
              <Button 
                className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-display text-lg neon-glow"
                onClick={() => handleAction("buy")}
                disabled={createTradeMutation.isPending}
              >
                BUY {selectedToken}
              </Button>
              <Button 
                variant="outline"
                className="w-full h-12 border-destructive text-destructive hover:bg-destructive/10 font-display text-lg"
                onClick={() => handleAction("sell")}
                disabled={createTradeMutation.isPending}
              >
                SELL {selectedToken}
              </Button>
            </div>

            <div className="pt-4 border-t border-border">
              <h4 className="text-sm font-medium mb-3 text-muted-foreground">SwarmIQ Insights</h4>
              <div className="p-3 bg-secondary/10 border border-secondary/30 rounded-xl">
                <p className="text-xs text-foreground/90 leading-relaxed">
                  Strong accumulation volume detected in the last hour. RSI is neutral but MACD suggests upward momentum. Recommended action: <strong>Accumulate</strong>.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
