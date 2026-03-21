import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router: IRouter = Router();

const JWT_SECRET = process.env.JWT_SECRET ?? "swarmiq-dev-secret-change-in-production";

const LEVEL_NAMES: Record<number, string> = { 1: "Beginner", 2: "Pro", 3: "Alpha" };
function getLevelName(level: number) { return LEVEL_NAMES[Math.min(level, 3)] ?? "Alpha"; }

function signToken(userId: number) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "30d" });
}

// POST /auth/register
router.post("/auth/register", async (req: Request, res: Response) => {
  const { email, password, username } = req.body as { email?: string; password?: string; username?: string };

  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: "Password must be at least 6 characters" });
    return;
  }

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing) {
    res.status(409).json({ error: "An account with this email already exists" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const [user] = await db.insert(usersTable).values({
    email,
    passwordHash,
    username: username ?? email.split("@")[0],
    xp: 0,
    level: 1,
    simulationBalance: 10000,
    totalProfitPercent: 0,
  }).returning();

  const token = signToken(user.id);
  res.status(201).json({
    token,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      xp: user.xp,
      level: user.level,
      levelName: getLevelName(user.level),
      simulationBalance: user.simulationBalance,
      profilePictureUrl: user.profilePictureUrl,
      walletAddress: user.walletAddress,
    }
  });
});

// POST /auth/login
router.post("/auth/login", async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user || !user.passwordHash) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const token = signToken(user.id);
  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      xp: user.xp,
      level: user.level,
      levelName: getLevelName(user.level),
      simulationBalance: user.simulationBalance,
      profilePictureUrl: user.profilePictureUrl,
      walletAddress: user.walletAddress,
    }
  });
});

// GET /auth/me — verify token and return current user
router.get("/auth/me", async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "No token provided" });
    return;
  }
  try {
    const { userId } = jwt.verify(authHeader.slice(7), JWT_SECRET) as { userId: number };
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    if (!user) { res.status(401).json({ error: "User not found" }); return; }
    res.json({
      id: user.id,
      email: user.email,
      username: user.username,
      xp: user.xp,
      level: user.level,
      levelName: getLevelName(user.level),
      simulationBalance: user.simulationBalance,
      profilePictureUrl: user.profilePictureUrl,
      walletAddress: user.walletAddress,
      totalProfitPercent: user.totalProfitPercent,
    });
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

// PATCH /auth/profile — update username, walletAddress, profilePictureUrl
router.patch("/auth/profile", async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "No token provided" });
    return;
  }
  try {
    const { userId } = jwt.verify(authHeader.slice(7), JWT_SECRET) as { userId: number };
    const { username, walletAddress, profilePictureUrl } = req.body as {
      username?: string;
      walletAddress?: string;
      profilePictureUrl?: string;
    };
    const updates: Record<string, string> = {};
    if (username) updates.username = username;
    if (walletAddress !== undefined) updates.walletAddress = walletAddress;
    if (profilePictureUrl !== undefined) updates.profilePictureUrl = profilePictureUrl;

    const [updated] = await db.update(usersTable).set(updates).where(eq(usersTable.id, userId)).returning();
    res.json({
      id: updated.id,
      email: updated.email,
      username: updated.username,
      xp: updated.xp,
      level: updated.level,
      levelName: getLevelName(updated.level),
      simulationBalance: updated.simulationBalance,
      profilePictureUrl: updated.profilePictureUrl,
      walletAddress: updated.walletAddress,
    });
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

export default router;
export { JWT_SECRET };
