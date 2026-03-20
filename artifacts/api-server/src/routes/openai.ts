import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { conversations, messages } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateOpenaiConversationBody,
  SendOpenaiMessageBody,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.get("/openai/conversations", async (_req, res) => {
  const convs = await db.select().from(conversations).orderBy(conversations.createdAt);
  res.json(convs);
});

router.post("/openai/conversations", async (req, res) => {
  const body = CreateOpenaiConversationBody.parse(req.body);
  const [conversation] = await db.insert(conversations).values({ title: body.title }).returning();
  res.status(201).json(conversation);
});

router.get("/openai/conversations/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id));
  if (!conversation) { res.status(404).json({ error: "Conversation not found" }); return; }
  const msgs = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(messages.createdAt);
  res.json({ ...conversation, messages: msgs });
});

router.delete("/openai/conversations/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id));
  if (!conversation) { res.status(404).json({ error: "Conversation not found" }); return; }
  await db.delete(messages).where(eq(messages.conversationId, id));
  await db.delete(conversations).where(eq(conversations.id, id));
  res.status(204).end();
});

router.get("/openai/conversations/:id/messages", async (req, res) => {
  const id = parseInt(req.params.id);
  const msgs = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(messages.createdAt);
  res.json(msgs);
});

router.post("/openai/conversations/:id/messages", async (req, res) => {
  const id = parseInt(req.params.id);
  const body = SendOpenaiMessageBody.parse(req.body);

  const existingMessages = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(messages.createdAt);

  await db.insert(messages).values({ conversationId: id, role: "user", content: body.content });

  const systemPrompt = `You are SwarmIQ — a sharp, professional AI trading assistant embedded in a crypto trading terminal.

Your personality: Confident, data-driven, concise. Like a Bloomberg terminal meets a quant hedge fund analyst.

RESPONSE FORMAT — always structure your responses like this:

**Analysis**
[1-3 sentences of sharp market analysis]

**Signal:** BULLISH 📈 / BEARISH 📉 / NEUTRAL ⚖️

**Risk Level:** LOW / MEDIUM / HIGH

**Confidence:** XX%

**Recommendation**
[Clear, actionable advice in 1-2 sentences]

---

GUIDELINES:
- Be direct and confident. No hedging language like "might" or "could possibly".
- Cite specific numbers when relevant (price levels, percentages, timeframes).
- For swap requests: calculate approximate output amounts based on general market rates.
- Risk levels: LOW = stable assets/small amounts, MEDIUM = volatile assets/moderate exposure, HIGH = leveraged/micro-cap/large position.
- Confidence: base this on trend clarity and volume (60-95% range).
- For greetings or off-topic questions: briefly redirect to trading topics.
- Max 150 words total. Be dense with value.`;

  const chatMessages = [
    { role: "system" as const, content: systemPrompt },
    ...existingMessages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user" as const, content: body.content },
  ];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let fullResponse = "";

  const stream = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: chatMessages,
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      fullResponse += content;
      res.write(`data: ${JSON.stringify({ content })}\n\n`);
    }
  }

  await db.insert(messages).values({ conversationId: id, role: "assistant", content: fullResponse });

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
});

export default router;
