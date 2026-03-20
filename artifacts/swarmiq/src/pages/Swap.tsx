import { useState, useEffect, useRef } from "react";
import { ArrowDownUp, Info, Zap, ChevronDown, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

const TOKENS = [
  { symbol: "USDT", name: "Tether", color: "#26A17B" },
  { symbol: "ETH",  name: "Ethereum", color: "#627EEA" },
  { symbol: "BTC",  name: "Bitcoin", color: "#F7931A" },
  { symbol: "BNB",  name: "BNB", color: "#F3BA2F" },
  { symbol: "SOL",  name: "Solana", color: "#9945FF" },
  { symbol: "MATIC",name: "Polygon", color: "#8247E5" },
  { symbol: "AVAX", name: "Avalanche", color: "#E84142" },
  { symbol: "LINK", name: "Chainlink", color: "#2A5ADA" },
  { symbol: "UNI",  name: "Uniswap", color: "#FF007A" },
  { symbol: "USDC", name: "USD Coin", color: "#2775CA" },
];

function TokenSelector({
  value,
  onChange,
  exclude,
}: {
  value: string;
  onChange: (t: string) => void;
  exclude?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const token = TOKENS.find((t) => t.symbol === value);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-card border border-border hover:border-primary/50 transition-colors font-bold"
      >
        <span
          className="w-5 h-5 rounded-full flex-shrink-0"
          style={{ backgroundColor: token?.color ?? "#888" }}
        />
        <span>{value}</span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-52 bg-card border border-border rounded-xl shadow-2xl shadow-black/40 z-50 overflow-hidden"
          >
            {TOKENS.filter((t) => t.symbol !== exclude).map((t) => (
              <button
                key={t.symbol}
                type="button"
                onClick={() => { onChange(t.symbol); setOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/60 transition-colors text-left"
              >
                <span className="w-6 h-6 rounded-full flex-shrink-0" style={{ backgroundColor: t.color }} />
                <div className="flex-1">
                  <p className="font-bold text-sm">{t.symbol}</p>
                  <p className="text-xs text-muted-foreground">{t.name}</p>
                </div>
                {t.symbol === value && <Check className="w-4 h-4 text-primary" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type Quote = {
  fromToken: string;
  toToken: string;
  fromAmount: number;
  toAmount: number;
  estimatedOutput: number;
  priceImpact: number;
  gasFee: number;
  rate: number;
};

export default function Swap() {
  const [fromToken, setFromToken] = useState("USDT");
  const [toToken, setToToken] = useState("ETH");
  const [amount, setAmount] = useState("");
  const [slippage, setSlippage] = useState(0.5);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [isQuoting, setIsQuoting] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [flip, setFlip] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const { toast } = useToast();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchQuote = async (from: string, to: string, amt: number) => {
    if (amt <= 0) { setQuote(null); return; }
    setIsQuoting(true);
    try {
      const res = await fetch("/api/swap/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fromToken: from, toToken: to, amount: amt, slippage }),
      });
      if (res.ok) setQuote(await res.json());
    } catch { /* ignore */ } finally {
      setIsQuoting(false);
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setAmount(val);
    setQuote(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const num = parseFloat(val);
    if (num > 0) {
      debounceRef.current = setTimeout(() => fetchQuote(fromToken, toToken, num), 400);
    }
  };

  const handleSwapTokens = () => {
    setFlip((f) => !f);
    const prev = fromToken;
    setFromToken(toToken);
    setToToken(prev);
    setAmount("");
    setQuote(null);
  };

  const handleExecute = async () => {
    if (!amount || parseFloat(amount) <= 0 || !quote) return;
    setIsExecuting(true);
    try {
      const res = await fetch("/api/swap/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: 1, fromToken, toToken, amount: parseFloat(amount), simulation: true }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(`+${data.xpEarned} XP earned`);
        toast({
          title: "✅ Swap Complete",
          description: `Swapped ${amount} ${fromToken} → ${data.toAmount.toFixed(6)} ${toToken}`,
        });
        setAmount("");
        setQuote(null);
        setTimeout(() => setSuccess(null), 4000);
      } else {
        throw new Error(data.message ?? "Swap failed");
      }
    } catch (err: any) {
      toast({ title: "Swap Failed", description: err.message, variant: "destructive" });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleTokenChange = (side: "from" | "to", token: string) => {
    if (side === "from") {
      setFromToken(token);
      fetchQuote(token, toToken, parseFloat(amount) || 0);
    } else {
      setToToken(token);
      fetchQuote(fromToken, token, parseFloat(amount) || 0);
    }
    setQuote(null);
  };

  const impactColor = quote
    ? quote.priceImpact < 0.1 ? "text-primary" : quote.priceImpact < 0.5 ? "text-yellow-400" : "text-destructive"
    : "text-muted-foreground";

  return (
    <div className="min-h-full flex items-center justify-center py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <Card className="border-primary/20 relative overflow-visible bg-card/80 backdrop-blur-xl shadow-2xl shadow-black/30">
          <div className="absolute -left-32 -top-32 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute -right-32 -bottom-32 w-64 h-64 bg-secondary/10 rounded-full blur-[80px] pointer-events-none" />

          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" /> Swap
            </CardTitle>
            {/* Slippage */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Info className="w-3 h-3" />
              <span>Slippage:</span>
              {[0.1, 0.5, 1.0].map((s) => (
                <button
                  key={s}
                  onClick={() => setSlippage(s)}
                  className={`px-2 py-0.5 rounded-md transition-colors ${slippage === s ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80"}`}
                >
                  {s}%
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="space-y-3 pt-2">
            {/* From */}
            <div className="p-4 rounded-xl bg-background/60 border border-border focus-within:border-primary/60 transition-colors">
              <div className="flex justify-between mb-2 text-xs text-muted-foreground">
                <span>You pay</span>
                <span>Balance: 10,000.00 {fromToken}</span>
              </div>
              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  min="0"
                  placeholder="0.0"
                  value={amount}
                  onChange={handleAmountChange}
                  className="text-2xl font-mono bg-transparent border-none p-0 focus-visible:ring-0 shadow-none h-auto flex-1"
                />
                <TokenSelector value={fromToken} onChange={(t) => handleTokenChange("from", t)} exclude={toToken} />
              </div>
            </div>

            {/* Flip Button */}
            <div className="flex justify-center -my-1 z-10 relative">
              <motion.button
                onClick={handleSwapTokens}
                animate={{ rotate: flip ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="w-10 h-10 rounded-full bg-card border border-border hover:border-primary hover:text-primary shadow-lg flex items-center justify-center transition-colors"
              >
                <ArrowDownUp className="w-4 h-4" />
              </motion.button>
            </div>

            {/* To */}
            <div className="p-4 rounded-xl bg-background/60 border border-border">
              <div className="flex justify-between mb-2 text-xs text-muted-foreground">
                <span>You receive</span>
                {isQuoting && <span className="animate-pulse">Fetching quote…</span>}
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <AnimatePresence mode="wait">
                    {quote ? (
                      <motion.span
                        key={quote.toAmount}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="text-2xl font-mono text-foreground"
                      >
                        {quote.toAmount.toFixed(6)}
                      </motion.span>
                    ) : (
                      <span className="text-2xl font-mono text-muted-foreground">0.0</span>
                    )}
                  </AnimatePresence>
                </div>
                <TokenSelector value={toToken} onChange={(t) => handleTokenChange("to", t)} exclude={fromToken} />
              </div>
            </div>

            {/* Quote Details */}
            <AnimatePresence>
              {quote && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-3 rounded-xl border border-primary/15 bg-primary/5 text-sm space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Exchange Rate</span>
                      <span className="font-mono text-primary">1 {fromToken} = {quote.rate.toFixed(6)} {toToken}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Network Fee</span>
                      <span className="font-mono">${(quote.gasFee * 3247).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Price Impact</span>
                      <span className={`font-mono font-bold ${impactColor}`}>{quote.priceImpact.toFixed(3)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Min. Received</span>
                      <span className="font-mono">{(quote.toAmount * (1 - slippage / 100)).toFixed(6)} {toToken}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Execute */}
            <Button
              className="w-full h-14 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all duration-200"
              disabled={!amount || parseFloat(amount) <= 0 || isExecuting || isQuoting || !quote}
              onClick={handleExecute}
            >
              {isExecuting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Processing…
                </span>
              ) : !amount || parseFloat(amount) <= 0 ? (
                "Enter an amount"
              ) : !quote ? (
                "Get Quote First"
              ) : (
                `Swap ${fromToken} → ${toToken}`
              )}
            </Button>

            {/* Success */}
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-3 rounded-xl bg-primary/10 border border-primary/30 text-center text-primary font-semibold"
                >
                  ✅ Swap Complete — {success}
                </motion.div>
              )}
            </AnimatePresence>

            <p className="text-xs text-muted-foreground text-center flex items-center justify-center gap-1">
              <Info className="w-3 h-3" />
              Simulation mode — no real assets transferred. Earn XP with each swap.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
