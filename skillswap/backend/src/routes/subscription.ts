import { Router } from "express";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

// No real payment processor is configured for this project. These endpoints model the
// subscription lifecycle (so the UI and data model are real) without moving any money.
// Wire up Stripe/etc. here in production behind a real checkout + webhook flow.

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const sub = await prisma.subscription.findUnique({ where: { userId: req.userId! } });
    res.json({ subscription: sub });
  })
);

router.post(
  "/upgrade",
  asyncHandler(async (req, res) => {
    const periodEnd = new Date();
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const [sub] = await prisma.$transaction([
      prisma.subscription.upsert({
        where: { userId: req.userId! },
        update: { plan: "PRO", currentPeriodEnd: periodEnd },
        create: { userId: req.userId!, plan: "PRO", currentPeriodEnd: periodEnd },
      }),
      prisma.user.update({ where: { id: req.userId! }, data: { plan: "PRO" } }),
    ]);

    await prisma.notification.create({
      data: {
        userId: req.userId!,
        type: "SYSTEM",
        title: "Welcome to SkillSwap Pro! ⭐",
        body: "Advanced AI coaching, matching, and analytics are now unlocked.",
        link: "/progress",
      },
    });

    res.json({ subscription: sub });
  })
);

router.post(
  "/downgrade",
  asyncHandler(async (req, res) => {
    const [sub] = await prisma.$transaction([
      prisma.subscription.upsert({
        where: { userId: req.userId! },
        update: { plan: "FREE", currentPeriodEnd: null },
        create: { userId: req.userId!, plan: "FREE" },
      }),
      prisma.user.update({ where: { id: req.userId! }, data: { plan: "FREE" } }),
    ]);
    res.json({ subscription: sub });
  })
);

export default router;
