import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, tradesTable, badgesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const TOKEN_PRICES: Record<string, number> = {
  ETH: 3247.82,
  BTC: 67834.12,
  USDT: 1.0,
  USDC: 1.0,
  BNB: 412.56,
  SOL: 178.34,
  MATIC: 0.8734,
  AVAX: 38.92,
  LINK: 18.45,
  UNI: 11.23,
  AAVE: 124.67,
  DAI: 1.0,
};

async function getTokenPrice(symbol: string): Promise<number> {
  return TOKEN_PRICES[symbol.toUpperCase()] ?? 1.0;
}

router.post("/swap/quote", async (req, res) => {
  const { fromToken, toToken, amount, slippage = 0.5 } = req.body as {
    fromToken: string;
    toToken: string;
    amount: number;
    slippage?: number;
  };

  const fromPrice = await getTokenPrice(fromToken);
  const toPrice = await getTokenPrice(toToken);

  const valueInUsd = amount * fromPrice;
  const priceImpact = amount > 1000 ? 0.15 : amount > 100 ? 0.08 : 0.03;
  const estimatedOutput = (valueInUsd / toPrice) * (1 - priceImpact / 100);
  const gasFee = 0.0025; // ETH

  res.json({
    fromToken: fromToken.toUpperCase(),
    toToken: toToken.toUpperCase(),
    fromAmount: amount,
    toAmount: estimatedOutput,
    estimatedOutput,
    priceImpact,
    gasFee,
    rate: toPrice / fromPrice,
  });
});

router.post("/swap/execute", async (req, res) => {
  const { userId, fromToken, toToken, amount, simulation = true } = req.body as {
    userId: number;
    fromToken: string;
    toToken: string;
    amount: number;
    simulation?: boolean;
  };

  const fromPrice = await getTokenPrice(fromToken);
  const toPrice = await getTokenPrice(toToken);
  const priceImpact = 0.05;
  const estimatedOutput = (amount * fromPrice / toPrice) * (1 - priceImpact / 100);

  const txHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;

  await db.insert(tradesTable).values({
    userId,
    type: "swap",
    fromToken: fromToken.toUpperCase(),
    toToken: toToken.toUpperCase(),
    fromAmount: amount,
    toAmount: estimatedOutput,
    priceAtTrade: fromPrice,
    simulation,
  });

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  let xpEarned = 10;

  if (user) {
    const newXp = (user.xp ?? 0) + xpEarned;
    const newLevel = Math.floor(newXp / 100) + 1;
    await db.update(usersTable)
      .set({ xp: newXp, level: Math.min(newLevel, 3) })
      .where(eq(usersTable.id, userId));

    const existingBadges = await db.select().from(badgesTable).where(eq(badgesTable.userId, userId));
    const tradeCount = await db.select().from(tradesTable).where(eq(tradesTable.userId, userId));

    if (tradeCount.length >= 5 && !existingBadges.find(b => b.name === "Smart Swapper")) {
      await db.insert(badgesTable).values({
        userId,
        name: "Smart Swapper",
        description: "Completed 5 token swaps",
        icon: "🔄",
      });
    }
  }

  res.json({
    success: true,
    txHash,
    fromToken: fromToken.toUpperCase(),
    toToken: toToken.toUpperCase(),
    fromAmount: amount,
    toAmount: estimatedOutput,
    xpEarned,
    message: simulation ? `Simulation swap complete! Swapped ${amount} ${fromToken} for ${estimatedOutput.toFixed(4)} ${toToken}` : `Swap complete! Swapped ${amount} ${fromToken} for ${estimatedOutput.toFixed(4)} ${toToken}`,
  });
});

export default router;
