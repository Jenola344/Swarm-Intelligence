import { useState, useRef, useEffect } from "react";
import { Send, Cpu, User, AlertTriangle, ArrowRight, RefreshCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChatStream } from "@/hooks/use-chat-stream";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

export default function Chat() {
  const [input, setInput] = useState("");
  const { messages, isTyping, sendMessage } = useChatStream();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    sendMessage(input);
    setInput("");
  };

  const suggestedPrompts = [
    "Analyze ETH/USD 4H chart",
    "Should I swap USDT to SOL right now?",
    "What are the top narrative tokens today?",
    "Explain impermanent loss"
  ];

  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto border border-border/50 rounded-2xl overflow-hidden glass-panel">
      {/* Header */}
      <div className="p-4 border-b border-border bg-card/80 backdrop-blur flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/50 neon-glow">
            <Cpu className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-display font-bold">SwarmIQ Agent</h2>
            <p className="text-xs text-primary flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" /> Online
            </p>
          </div>
        </div>
        <Badge variant="outline" className="border-secondary text-secondary">GPT-5.2 Core</Badge>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 mt-12">
              <Cpu className="w-16 h-16 text-primary/20 mb-4" />
              <h3 className="text-2xl font-display font-bold text-foreground/80 mb-2">How can I assist your trades?</h3>
              <p className="text-muted-foreground max-w-md mb-8">
                I can analyze markets, execute simulated swaps, track your portfolio, and provide risk-adjusted trading signals.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                {suggestedPrompts.map((prompt) => (
                  <Button 
                    key={prompt} 
                    variant="outline" 
                    className="justify-start h-auto py-3 px-4 bg-background/50 border-border hover:border-primary/50 hover:text-primary text-left whitespace-normal"
                    onClick={() => {
                      setInput(prompt);
                    }}
                  >
                    {prompt}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={msg.id || idx} className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === "user" ? "bg-secondary/20 border border-secondary" : "bg-primary/20 border border-primary neon-glow"
                }`}>
                  {msg.role === "user" ? <User className="w-4 h-4 text-secondary" /> : <Cpu className="w-4 h-4 text-primary" />}
                </div>
                <div className={`max-w-[80%] rounded-2xl p-4 ${
                  msg.role === "user" 
                    ? "bg-secondary/10 border border-secondary/30 text-foreground rounded-tr-sm" 
                    : "bg-card border border-border rounded-tl-sm shadow-lg shadow-black/20"
                }`}>
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  
                  {/* Mock Action Cards for AI responses if it contains certain keywords */}
                  {msg.role === "assistant" && !msg.isStreaming && msg.content.toLowerCase().includes("swap") && (
                    <div className="mt-4 p-3 bg-background/50 border border-primary/30 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <RefreshCcw className="w-4 h-4 text-primary" />
                        <span className="font-mono text-sm">Suggested Swap</span>
                      </div>
                      <Button size="sm" className="bg-primary/20 text-primary hover:bg-primary/30 h-8">
                        View Quote <ArrowRight className="w-3 h-3 ml-1" />
                      </Button>
                    </div>
                  )}
                  {msg.role === "assistant" && !msg.isStreaming && msg.content.toLowerCase().includes("risk") && (
                    <div className="mt-3 flex items-center gap-2">
                      <Badge variant="outline" className="border-destructive/50 text-destructive bg-destructive/10">
                        <AlertTriangle className="w-3 h-3 mr-1" /> High Risk
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          {isTyping && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary flex items-center justify-center shrink-0">
                <Cpu className="w-4 h-4 text-primary" />
              </div>
              <div className="bg-card border border-border rounded-2xl rounded-tl-sm p-4 flex gap-1 items-center">
                <span className="w-2 h-2 rounded-full bg-primary animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-primary animate-bounce delay-100" />
                <span className="w-2 h-2 rounded-full bg-primary animate-bounce delay-200" />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 bg-background border-t border-border">
        <form onSubmit={handleSend} className="relative flex items-center">
          <Input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask SwarmIQ a question..."
            className="pr-12 bg-card border-border/50 focus:border-primary focus:ring-primary/20 h-14 rounded-xl text-base"
            disabled={isTyping}
          />
          <Button 
            type="submit" 
            size="icon" 
            className="absolute right-2 h-10 w-10 bg-primary hover:bg-primary/90 text-primary-foreground neon-glow rounded-lg"
            disabled={!input.trim() || isTyping}
          >
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
