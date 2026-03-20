import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, badgesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

const LEVEL_NAMES: Record<number, string> = {
  1: "Beginner",
  2: "Pro",
  3: "Alpha",
};

function getLevelName(level: number): string {
  return LEVEL_NAMES[Math.min(level, 3)] ?? "Alpha";
}

const XP_MAP: Record<string, number> = {
  swap: 10,
  trade: 20,
  profitable_trade: 50,
  login: 5,
};

const BADGE_THRESHOLDS = [
  { xp: 50, name: "First Steps", description: "Earned your first 50 XP", icon: "🌟" },
  { xp: 200, name: "Rising Star", description: "Reached 200 XP", icon: "⭐" },
  { xp: 500, name: "Dip Hunter", description: "Earned 500 XP", icon: "🎯" },
  { xp: 1000, name: "Crypto Veteran", description: "Reached 1000 XP - Elite status!", icon: "💎" },
];

router.post("/gamification/xp", async (req, res) => {
  const { userId, action, amount } = req.body as {
    userId: number;
    action: string;
    amount?: number;
  };

  const xpToAdd = amount ?? XP_MAP[action] ?? 5;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const newXp = user.xp + xpToAdd;
  const newLevel = Math.min(Math.floor(newXp / 200) + 1, 3);

  await db
    .update(usersTable)
    .set({ xp: newXp, level: newLevel })
    .where(eq(usersTable.id, userId));

  const existingBadges = await db.select().from(badgesTable).where(eq(badgesTable.userId, userId));
  let badgeAwarded: string | null = null;

  for (const threshold of BADGE_THRESHOLDS) {
    if (newXp >= threshold.xp && !existingBadges.find(b => b.name === threshold.name)) {
      await db.insert(badgesTable).values({
        userId,
        name: threshold.name,
        description: threshold.description,
        icon: threshold.icon,
      });
      badgeAwarded = threshold.name;
      break;
    }
  }

  res.json({
    userId,
    xp: newXp,
    level: newLevel,
    levelName: getLevelName(newLevel),
    xpEarned: xpToAdd,
    badgeAwarded,
  });
});

router.get("/gamification/leaderboard", async (_req, res) => {
  const users = await db
    .select()
    .from(usersTable)
    .orderBy(desc(usersTable.xp))
    .limit(50);

  const leaderboard = users.map((user, i) => ({
    rank: i + 1,
    userId: user.id,
    username: user.username ?? `Trader${user.id}`,
    walletAddress: user.walletAddress ?? "0x0000...0000",
    xp: user.xp,
    level: user.level,
    levelName: getLevelName(user.level),
    totalProfitPercent: user.totalProfitPercent,
  }));

  if (leaderboard.length === 0) {
    const mockLeaderboard = [
      { rank: 1, userId: 999, username: "CryptoWhale", walletAddress: "0x1234...abcd", xp: 1850, level: 3, levelName: "Alpha", totalProfitPercent: 42.5 },
      { rank: 2, userId: 998, username: "DipHunter99", walletAddress: "0x5678...efgh", xp: 1320, level: 3, levelName: "Alpha", totalProfitPercent: 28.3 },
      { rank: 3, userId: 997, username: "SwarmMaster", walletAddress: "0x9abc...ijkl", xp: 980, level: 2, levelName: "Pro", totalProfitPercent: 19.1 },
      { rank: 4, userId: 996, username: "TokenSurfer", walletAddress: "0xdef0...mnop", xp: 670, level: 2, levelName: "Pro", totalProfitPercent: 12.7 },
      { rank: 5, userId: 995, username: "AlphaSeeker", walletAddress: "0x1357...qrst", xp: 420, level: 1, levelName: "Beginner", totalProfitPercent: 7.2 },
    ];
    res.json(mockLeaderboard);
    return;
  }

  res.json(leaderboard);
});

router.get("/gamification/badges", async (req, res) => {
  const userId = parseInt(req.query.userId as string);
  if (isNaN(userId)) {
    res.status(400).json({ error: "Invalid userId" });
    return;
  }

  const badges = await db
    .select()
    .from(badgesTable)
    .where(eq(badgesTable.userId, userId))
    .orderBy(badgesTable.earnedAt);

  res.json(badges);
});

export default router;
