import { Router, type IRouter } from "express";
import healthRouter from "./health";
import openaiRouter from "./openai";
import marketRouter from "./market";
import swapRouter from "./swap";
import userRouter from "./user";
import gamificationRouter from "./gamification";
import tradesRouter from "./trades";

const router: IRouter = Router();

router.use(healthRouter);
router.use(openaiRouter);
router.use(marketRouter);
router.use(swapRouter);
router.use(userRouter);
router.use(gamificationRouter);
router.use(tradesRouter);

export default router;
