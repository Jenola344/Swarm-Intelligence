import { useState, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateOpenaiConversation,
  getGetOpenaiConversationQueryKey,
} from "@workspace/api-client-react";

export type StreamMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
};

export function useChatStream(initialConversationId?: number) {
  const [conversationId, setConversationId] = useState<number | undefined>(initialConversationId);
  const [messages, setMessages] = useState<StreamMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const queryClient = useQueryClient();
  const createConvMutation = useCreateOpenaiConversation();
  
  const abortControllerRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(async (content: string) => {
    setIsTyping(true);
    let currentConvId = conversationId;

    // Add user message to UI immediately
    const userMsg: StreamMessage = { id: Date.now().toString(), role: "user", content };
    setMessages((prev) => [...prev, userMsg]);

    try {
      if (!currentConvId) {
        const conv = await createConvMutation.mutateAsync({ data: { title: "New Chat" } });
        currentConvId = conv.id;
        setConversationId(conv.id);
      }

      const assistantMsgId = (Date.now() + 1).toString();
      setMessages((prev) => [...prev, { id: assistantMsgId, role: "assistant", content: "", isStreaming: true }]);

      abortControllerRef.current = new AbortController();

      const response = await fetch(`/api/openai/conversations/${currentConvId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok || !response.body) throw new Error("Failed to send message");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.done) break;
              if (data.content) {
                assistantContent += data.content;
                setMessages((prev) => 
                  prev.map(msg => 
                    msg.id === assistantMsgId 
                      ? { ...msg, content: assistantContent } 
                      : msg
                  )
                );
              }
            } catch (e) {
              // ignore parse errors for incomplete chunks
            }
          }
        }
      }

      setMessages((prev) => 
        prev.map(msg => msg.id === assistantMsgId ? { ...msg, isStreaming: false } : msg)
      );
      
      // Invalidate queries to refresh history
      queryClient.invalidateQueries({ queryKey: getGetOpenaiConversationQueryKey(currentConvId) });

    } catch (error: any) {
      if (error.name !== "AbortError") {
        console.error("Chat error:", error);
      }
    } finally {
      setIsTyping(false);
    }
  }, [conversationId, createConvMutation, queryClient]);

  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setMessages((prev) => 
        prev.map(msg => msg.isStreaming ? { ...msg, isStreaming: false } : msg)
      );
      setIsTyping(false);
    }
  }, []);

  return {
    conversationId,
    messages,
    isTyping,
    sendMessage,
    stopStreaming,
    setMessages // to initialize from history
  };
}
