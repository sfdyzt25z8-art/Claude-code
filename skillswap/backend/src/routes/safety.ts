import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { badRequest, notFound } from "../lib/httpError";

const router = Router();
router.use(requireAuth);

const REASONS = [
  "SPAM", "HARASSMENT", "INAPPROPRIATE_CONTENT", "SCAM_OR_FRAUD", "SAFETY_CONCERN", "OTHER",
] as const;

router.get(
  "/blocks",
  asyncHandler(async (req, res) => {
    const blocks = await prisma.block.findMany({
      where: { blockerId: req.userId! },
      include: { blocked: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({
      blocks: blocks.map((b) => ({
        id: b.id,
        createdAt: b.createdAt,
        user: { id: b.blocked.id, username: b.blocked.username, firstName: b.blocked.firstName, avatarEmoji: b.blocked.avatarEmoji },
      })),
    });
  })
);

router.post(
  "/blocks/:userId",
  asyncHandler(async (req, res) => {
    const targetId = req.params.userId;
    if (targetId === req.userId) throw badRequest("You can't block yourself");
    const target = await prisma.user.findUnique({ where: { id: targetId } });
    if (!target) throw notFound("User not found");

    await prisma.block.upsert({
      where: { blockerId_blockedId: { blockerId: req.userId!, blockedId: targetId } },
      update: {},
      create: { blockerId: req.userId!, blockedId: targetId },
    });
    res.json({ ok: true });
  })
);

router.delete(
  "/blocks/:userId",
  asyncHandler(async (req, res) => {
    await prisma.block.deleteMany({ where: { blockerId: req.userId!, blockedId: req.params.userId } });
    res.json({ ok: true });
  })
);

const reportSchema = z.object({
  reason: z.enum(REASONS),
  details: z.string().trim().max(1000).default(""),
  messageId: z.string().optional(),
});

router.post(
  "/reports/:userId",
  asyncHandler(async (req, res) => {
    const targetId = req.params.userId;
    if (targetId === req.userId) throw badRequest("You can't report yourself");
    const target = await prisma.user.findUnique({ where: { id: targetId } });
    if (!target) throw notFound("User not found");
    const data = reportSchema.parse(req.body);

    const report = await prisma.report.create({
      data: {
        reporterId: req.userId!,
        reportedUserId: targetId,
        reason: data.reason,
        details: data.details,
        messageId: data.messageId,
      },
    });

    // Basic anti-abuse: auto-flag accounts that accumulate multiple open reports for review.
    const openReports = await prisma.report.count({ where: { reportedUserId: targetId, status: "OPEN" } });
    if (openReports >= 3 && target.moderationStatus === "ACTIVE") {
      await prisma.user.update({ where: { id: targetId }, data: { moderationStatus: "WARNED" } });
    }

    res.status(201).json({ ok: true, reportId: report.id });
  })
);

export default router;
