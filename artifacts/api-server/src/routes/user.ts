import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const LEVEL_NAMES: Record<number, string> = {
  1: "Beginner",
  2: "Pro",
  3: "Alpha",
};

function getLevelName(level: number): string {
  return LEVEL_NAMES[Math.min(level, 3)] ?? "Alpha";
}

router.get("/user/profile", async (req, res) => {
  const walletAddress = req.query.walletAddress as string | undefined;

  if (walletAddress) {
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.walletAddress, walletAddress));
    if (user) {
      res.json({ ...user, levelName: getLevelName(user.level) });
      return;
    }
  }

  const [existingUser] = await db.select().from(usersTable).limit(1);
  if (existingUser) {
    res.json({ ...existingUser, levelName: getLevelName(existingUser.level) });
    return;
  }

  const [newUser] = await db
    .insert(usersTable)
    .values({
      walletAddress: walletAddress ?? null,
      username: "Trader",
      xp: 0,
      level: 1,
      simulationBalance: 10000,
      totalProfitPercent: 0,
    })
    .returning();

  res.json({ ...newUser, levelName: getLevelName(newUser.level) });
});

router.post("/user/profile", async (req, res) => {
  const { walletAddress, username } = req.body as {
    walletAddress?: string;
    username?: string;
  };

  const [existingUser] = await db.select().from(usersTable).limit(1);

  if (existingUser) {
    const updates: Partial<typeof usersTable.$inferInsert> = {};
    if (walletAddress) updates.walletAddress = walletAddress;
    if (username) updates.username = username;

    const [updated] = await db
      .update(usersTable)
      .set(updates)
      .where(eq(usersTable.id, existingUser.id))
      .returning();
    res.json({ ...updated, levelName: getLevelName(updated.level) });
  } else {
    const [newUser] = await db
      .insert(usersTable)
      .values({
        walletAddress: walletAddress ?? null,
        username: username ?? "Trader",
        xp: 0,
        level: 1,
        simulationBalance: 10000,
        totalProfitPercent: 0,
      })
      .returning();
    res.json({ ...newUser, levelName: getLevelName(newUser.level) });
  }
});

export default router;
