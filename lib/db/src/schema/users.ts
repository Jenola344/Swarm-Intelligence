import { pgTable, text, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").unique(),
  passwordHash: text("password_hash"),
  walletAddress: text("wallet_address").unique(),
  username: text("username"),
  profilePictureUrl: text("profile_picture_url"),
  xp: integer("xp").notNull().default(0),
  level: integer("level").notNull().default(1),
  simulationBalance: real("simulation_balance").notNull().default(10000),
  totalProfitPercent: real("total_profit_percent").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
