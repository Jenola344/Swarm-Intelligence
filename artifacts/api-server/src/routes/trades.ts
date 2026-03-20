import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { tradesTable, usersTable, badgesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/trades", async (req, res) => {
  const userId = parseInt(req.query.userId as string);
  if (isNaN(userId)) {
    res.status(400).json({ error: "Invalid userId" });
    return;
  }

  const trades = await db
    .select()
    .from(tradesTable)
    .where(eq(tradesTable.userId, userId))
    .orderBy(desc(tradesTable.createdAt))
    .limit(50);

  res.json(trades);
});

router.post("/trades", async (req, res) => {
  const {
    userId,
    type,
    fromToken,
    toToken,
    fromAmount,
    toAmount,
    priceAtTrade,
    simulation = true,
  } = req.body as {
    userId: number;
    type: string;
    fromToken: string;
    toToken: string;
    fromAmount: number;
    toAmount: number;
    priceAtTrade?: number;
    simulation?: boolean;
  };

  const [trade] = await db
    .insert(tradesTable)
    .values({
      userId,
      type,
      fromToken: fromToken.toUpperCase(),
      toToken: toToken.toUpperCase(),
      fromAmount,
      toAmount,
      priceAtTrade: priceAtTrade ?? null,
      simulation,
    })
    .returning();

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (user) {
    const xpAmount = type === "buy" || type === "sell" ? 20 : 10;
    const newXp = user.xp + xpAmount;
    const newLevel = Math.min(Math.floor(newXp / 200) + 1, 3);

    await db.update(usersTable)
      .set({ xp: newXp, level: newLevel })
      .where(eq(usersTable.id, userId));

    const existingBadges = await db.select().from(badgesTable).where(eq(badgesTable.userId, userId));
    const allTrades = await db.select().from(tradesTable).where(eq(tradesTable.userId, userId));

    if (allTrades.length >= 10 && !existingBadges.find(b => b.name === "Dip Hunter")) {
      await db.insert(badgesTable).values({
        userId,
        name: "Dip Hunter",
        description: "Made 10 trades - you know how to play the dips!",
        icon: "🎯",
      });
    }
  }

  res.status(201).json(trade);
});

export default router;
