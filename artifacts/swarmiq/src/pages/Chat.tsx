import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, RotateCcw, TrendingUp, TrendingDown, Minus, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useChatStream } from "@/hooks/use-chat-stream";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

const PROMPTS = [
  { icon: "📊", text: "Analyze ETH/USD — is now a good entry point?" },
  { icon: "🔄", text: "Should I swap 500 USDT to SOL right now?" },
  { icon: "🐋", text: "What are the top narrative tokens this week?" },
  { icon: "⚡", text: "Explain impermanent loss in DeFi pools" },
];

function parseRiskLevel(content: string): "LOW" | "MEDIUM" | "HIGH" | null {
  const m = content.match(/\*\*Risk Level:\*\*\s*(LOW|MEDIUM|HIGH)/i);
  return m ? (m[1].toUpperCase() as "LOW" | "MEDIUM" | "HIGH") : null;
}

function parseSignal(content: string): "BULLISH" | "BEARISH" | "NEUTRAL" | null {
  if (/\*\*Signal:\*\*.*BULLISH/i.test(content)) return "BULLISH";
  if (/\*\*Signal:\*\*.*BEARISH/i.test(content)) return "BEARISH";
  if (/\*\*Signal:\*\*.*NEUTRAL/i.test(content)) return "NEUTRAL";
  return null;
}

function parseConfidence(content: string): number | null {
  const m = content.match(/\*\*Confidence:\*\*\s*(\d+)%/i);
  return m ? parseInt(m[1]) : null;
}

function formatMessage(content: string) {
  return content
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/---/g, '<hr class="border-border/50 my-2" />')
    .split("\n")
    .map((line, i) => `<p key="${i}" class="leading-relaxed">${line || "&nbsp;"}</p>`)
    .join("");
}

const riskConfig = {
  LOW:    { color: "text-primary border-primary/40 bg-primary/10", label: "LOW RISK" },
  MEDIUM: { color: "text-yellow-400 border-yellow-400/40 bg-yellow-400/10", label: "MEDIUM RISK" },
  HIGH:   { color: "text-destructive border-destructive/40 bg-destructive/10", label: "HIGH RISK" },
};

const signalConfig = {
  BULLISH: { icon: TrendingUp,   color: "text-primary border-primary/40 bg-primary/10" },
  BEARISH: { icon: TrendingDown, color: "text-destructive border-destructive/40 bg-destructive/10" },
  NEUTRAL: { icon: Minus,        color: "text-yellow-400 border-yellow-400/40 bg-yellow-400/10" },
};

export default function Chat() {
  const [input, setInput] = useState("");
  const { messages, isTyping, sendMessage, setMessages, conversationId } = useChatStream();
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isTyping) return;
    sendMessage(trimmed);
    setInput("");
  };

  const handlePrompt = (text: string) => {
    setInput(text);
    inputRef.current?.focus();
  };

  const handleNewChat = () => {
    setMessages([]);
  };

  return (
    <div className="h-full flex flex-col max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-2 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/40 flex items-center justify-center shadow-[0_0_12px_rgba(0,255,159,0.2)]">
            <Bot className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold leading-none">SwarmIQ Agent</h2>
            <p className="text-xs text-primary flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Online · GPT-5.2
            </p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={handleNewChat} className="text-muted-foreground hover:text-foreground gap-1.5">
          <RotateCcw className="w-3.5 h-3.5" /> New chat
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-5 pb-4 pr-1 scroll-smooth">
        <AnimatePresence initial={false}>
          {messages.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(0,255,159,0.1)]">
                <Bot className="w-10 h-10 text-primary/60" />
              </div>
              <h3 className="text-2xl font-bold mb-2">How can I assist you?</h3>
              <p className="text-muted-foreground max-w-sm mb-8 text-sm">
                Get real-time AI trading signals, market analysis, and swap guidance.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
                {PROMPTS.map((p) => (
                  <button
                    key={p.text}
                    onClick={() => handlePrompt(p.text)}
                    className="flex items-start gap-3 p-3 rounded-xl bg-card border border-border hover:border-primary/40 hover:bg-card/80 transition-all text-left group"
                  >
                    <span className="text-lg">{p.icon}</span>
                    <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{p.text}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            messages.map((msg, idx) => {
              const risk = msg.role === "assistant" ? parseRiskLevel(msg.content) : null;
              const signal = msg.role === "assistant" ? parseSignal(msg.content) : null;
              const confidence = msg.role === "assistant" ? parseConfidence(msg.content) : null;
              const SignalIcon = signal ? signalConfig[signal].icon : null;

              return (
                <motion.div
                  key={msg.id ?? idx}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  {/* Avatar */}
                  <div className={`w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center mt-0.5 ${
                    msg.role === "user"
                      ? "bg-secondary/20 border border-secondary/40"
                      : "bg-primary/15 border border-primary/40 shadow-[0_0_8px_rgba(0,255,159,0.15)]"
                  }`}>
                    {msg.role === "user"
                      ? <User className="w-3.5 h-3.5 text-secondary" />
                      : <Bot className="w-3.5 h-3.5 text-primary" />
                    }
                  </div>

                  {/* Bubble */}
                  <div className={`max-w-[82%] ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col gap-2`}>
                    <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-primary/10 border border-primary/20 rounded-tr-sm"
                        : "bg-card border border-border/80 rounded-tl-sm shadow-sm"
                    }`}>
                      {msg.role === "assistant" ? (
                        <div
                          className="prose-sm prose-invert max-w-none [&_strong]:text-foreground [&_strong]:font-semibold [&_hr]:border-border/40 [&_p]:mb-1 [&_p]:last:mb-0"
                          dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                        />
                      ) : (
                        <p>{msg.content}</p>
                      )}

                      {/* Streaming cursor */}
                      {msg.isStreaming && (
                        <span className="inline-block w-0.5 h-4 bg-primary animate-pulse ml-0.5 align-middle" />
                      )}
                    </div>

                    {/* AI badges (shown after streaming completes) */}
                    {msg.role === "assistant" && !msg.isStreaming && (signal || risk || confidence !== null) && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-wrap gap-2"
                      >
                        {signal && SignalIcon && (
                          <Badge variant="outline" className={`text-xs gap-1 ${signalConfig[signal].color}`}>
                            <SignalIcon className="w-3 h-3" />
                            {signal}
                          </Badge>
                        )}
                        {risk && (
                          <Badge variant="outline" className={`text-xs ${riskConfig[risk].color}`}>
                            {riskConfig[risk].label}
                          </Badge>
                        )}
                        {confidence !== null && (
                          <Badge variant="outline" className="text-xs border-border text-muted-foreground">
                            <Zap className="w-3 h-3 mr-1 text-primary" />
                            {confidence}% confidence
                          </Badge>
                        )}
                      </motion.div>
                    )}

                    {/* Action buttons */}
                    {msg.role === "assistant" && !msg.isStreaming && msg.content.toLowerCase().includes("swap") && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                        <Link href="/swap">
                          <Button size="sm" variant="outline" className="h-7 text-xs border-primary/30 text-primary hover:bg-primary/10 gap-1.5">
                            <Zap className="w-3 h-3" /> Open Swap
                          </Button>
                        </Link>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>

        {/* Typing indicator */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3"
          >
            <div className="w-7 h-7 rounded-lg bg-primary/15 border border-primary/40 flex items-center justify-center flex-shrink-0 shadow-[0_0_8px_rgba(0,255,159,0.15)]">
              <Bot className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="bg-card border border-border/80 rounded-2xl rounded-tl-sm px-5 py-3.5 flex items-center gap-1.5">
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  className="w-1.5 h-1.5 rounded-full bg-primary"
                  style={{ animation: `bounce 1s ${delay}ms infinite` }}
                />
              ))}
            </div>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="pt-4 border-t border-border/50">
        <form onSubmit={handleSend} className="flex items-center gap-3 bg-card border border-border/80 rounded-xl p-2 focus-within:border-primary/50 transition-colors shadow-sm">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask SwarmIQ anything…"
            disabled={isTyping}
            className="flex-1 bg-transparent outline-none text-sm px-2 placeholder:text-muted-foreground"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || isTyping}
            className="h-9 w-9 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg flex-shrink-0 shadow-md shadow-primary/20 transition-all"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
        <p className="text-center text-xs text-muted-foreground/50 mt-2">
          SwarmIQ can make mistakes. Verify important trading decisions independently.
        </p>
      </div>
    </div>
  );
}
