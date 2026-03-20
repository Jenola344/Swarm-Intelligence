import { useState } from "react";
import { ArrowDownUp, Settings, AlertCircle, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useExecuteSwap, useGetSwapQuote } from "@workspace/api-client-react";

export default function Swap() {
  const [fromToken, setFromToken] = useState("USDT");
  const [toToken, setToToken] = useState("ETH");
  const [amount, setAmount] = useState("");
  const { toast } = useToast();

  const getQuoteMutation = useGetSwapQuote();
  const executeSwapMutation = useExecuteSwap();

  const handleSwapTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setAmount("");
    getQuoteMutation.reset();
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setAmount(val);
    if (parseFloat(val) > 0) {
      // Debounce this in a real app
      getQuoteMutation.mutate({
        data: { fromToken, toToken, amount: parseFloat(val), slippage: 0.5 }
      });
    } else {
      getQuoteMutation.reset();
    }
  };

  const handleExecute = () => {
    if (!amount || parseFloat(amount) <= 0) return;
    
    executeSwapMutation.mutate({
      data: {
        userId: 1, // Mock user ID
        fromToken,
        toToken,
        amount: parseFloat(amount),
        simulation: true
      }
    }, {
      onSuccess: (res) => {
        toast({
          title: "Swap Executed (Simulation)",
          description: `Successfully swapped ${amount} ${fromToken} to ${res.toAmount.toFixed(4)} ${toToken}. Earned ${res.xpEarned} XP!`,
          variant: "default",
          className: "bg-primary/10 border-primary text-primary"
        });
        setAmount("");
        getQuoteMutation.reset();
      },
      onError: () => {
        toast({
          title: "Swap Failed",
          description: "An error occurred during the simulated swap.",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <div className="h-full flex items-center justify-center p-4">
      <Card className="w-full max-w-md glass-panel border-primary/20 relative overflow-visible">
        {/* Glow Effects */}
        <div className="absolute -left-32 -top-32 w-64 h-64 bg-primary/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -right-32 -bottom-32 w-64 h-64 bg-secondary/20 rounded-full blur-[100px] pointer-events-none" />

        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="font-display text-xl flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" /> Sim Swap
          </CardTitle>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
            <Settings className="w-5 h-5" />
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* From Token */}
          <div className="p-4 rounded-xl bg-background/50 border border-border focus-within:border-primary/50 transition-colors">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-muted-foreground">You pay</span>
              <span className="text-sm text-muted-foreground">Balance: 10,000.00 {fromToken}</span>
            </div>
            <div className="flex items-center gap-4">
              <Input 
                type="number" 
                placeholder="0.0" 
                value={amount}
                onChange={handleAmountChange}
                className="text-3xl font-mono bg-transparent border-none p-0 focus-visible:ring-0 shadow-none h-auto"
              />
              <Badge variant="secondary" className="text-lg px-3 py-1 bg-card hover:bg-card/80 cursor-pointer border border-border">
                {fromToken}
              </Badge>
            </div>
          </div>

          {/* Swap Button */}
          <div className="relative flex justify-center -my-2 z-10">
            <Button 
              variant="outline" 
              size="icon" 
              onClick={handleSwapTokens}
              className="rounded-full bg-card border-border hover:border-primary hover:text-primary w-10 h-10 shadow-lg"
            >
              <ArrowDownUp className="w-4 h-4" />
            </Button>
          </div>

          {/* To Token */}
          <div className="p-4 rounded-xl bg-background/50 border border-border">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-muted-foreground">You receive</span>
            </div>
            <div className="flex items-center gap-4">
              <Input 
                readOnly
                value={getQuoteMutation.data?.toAmount?.toFixed(6) || "0.0"}
                className="text-3xl font-mono bg-transparent border-none p-0 focus-visible:ring-0 shadow-none h-auto text-muted-foreground"
              />
              <Badge variant="secondary" className="text-lg px-3 py-1 bg-card hover:bg-card/80 cursor-pointer border border-border">
                {toToken}
              </Badge>
            </div>
          </div>

          {/* Quote Details */}
          {getQuoteMutation.data && (
            <div className="p-3 rounded-lg border border-primary/10 bg-primary/5 text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Rate</span>
                <span className="font-mono text-primary">1 {fromToken} = {getQuoteMutation.data.rate.toFixed(4)} {toToken}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Network Fee</span>
                <span className="font-mono">${getQuoteMutation.data.gasFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price Impact</span>
                <span className="font-mono text-primary">&lt; {getQuoteMutation.data.priceImpact.toFixed(2)}%</span>
              </div>
            </div>
          )}

          <Button 
            className="w-full h-14 text-lg font-display neon-glow bg-primary text-primary-foreground hover:bg-primary/90 mt-4"
            disabled={!amount || parseFloat(amount) <= 0 || executeSwapMutation.isPending || getQuoteMutation.isPending}
            onClick={handleExecute}
          >
            {executeSwapMutation.isPending ? "Executing..." : "Simulate Swap"}
          </Button>

          <div className="flex items-start gap-2 mt-4 text-xs text-muted-foreground">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-primary/50" />
            <p>This is a simulated swap. No real assets will be transferred. XP will be awarded upon successful completion.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
