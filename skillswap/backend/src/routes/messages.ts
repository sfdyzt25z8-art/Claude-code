import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { forbidden, notFound } from "../lib/httpError";
import { isBlockedEitherWay } from "../lib/safety";

const router = Router();
router.use(requireAuth);

const messageLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "You're sending messages too quickly. Please slow down." },
});

function otherUser(conv: { userAId: string; userA: any; userBId: string; userB: any }, myId: string) {
  return conv.userAId === myId ? conv.userB : conv.userA;
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const convs = await prisma.conversation.findMany({
      where: {
        OR: [
          { userAId: req.userId!, deletedByA: false },
          { userBId: req.userId!, deletedByB: false },
        ],
      },
      include: {
        userA: true,
        userB: true,
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { lastMessageAt: "desc" },
    });

    const results = await Promise.all(
      convs.map(async (c) => {
        const other = otherUser(c, req.userId!);
        const unread = await prisma.message.count({
          where: { conversationId: c.id, senderId: { not: req.userId! }, readAt: null },
        });
        return {
          id: c.id,
          otherUser: {
            id: other.id,
            username: other.username,
            firstName: other.firstName,
            avatarEmoji: other.avatarEmoji,
            avatarColor: other.avatarColor,
          },
          lastMessage: c.messages[0] ? { body: c.messages[0].body, senderId: c.messages[0].senderId, createdAt: c.messages[0].createdAt } : null,
          lastMessageAt: c.lastMessageAt,
          unreadCount: unread,
        };
      })
    );

    res.json({ conversations: results });
  })
);

async function loadOwnedConversation(id: string, userId: string) {
  const conv = await prisma.conversation.findUnique({ where: { id }, include: { userA: true, userB: true } });
  if (!conv || (conv.userAId !== userId && conv.userBId !== userId)) throw notFound("Conversation not found");
  return conv;
}

router.get(
  "/:id/messages",
  asyncHandler(async (req, res) => {
    const conv = await loadOwnedConversation(req.params.id, req.userId!);
    const messages = await prisma.message.findMany({
      where: { conversationId: conv.id },
      orderBy: { createdAt: "asc" },
      take: 200,
    });
    await prisma.message.updateMany({
      where: { conversationId: conv.id, senderId: { not: req.userId! }, readAt: null },
      data: { readAt: new Date() },
    });
    res.json({
      conversation: { id: conv.id, otherUser: otherUser(conv, req.userId!) },
      messages: messages.map((m) => ({ id: m.id, senderId: m.senderId, body: m.body, createdAt: m.createdAt, readAt: m.readAt })),
    });
  })
);

const sendSchema = z.object({ body: z.string().trim().min(1).max(4000) });

router.post(
  "/:id/messages",
  messageLimiter,
  asyncHandler(async (req, res) => {
    const conv = await loadOwnedConversation(req.params.id, req.userId!);
    const other = otherUser(conv, req.userId!);
    if (await isBlockedEitherWay(req.userId!, other.id)) {
      throw forbidden("You can't message this user");
    }
    const { body } = sendSchema.parse(req.body);

    const message = await prisma.message.create({
      data: { conversationId: conv.id, senderId: req.userId!, body },
    });
    await prisma.conversation.update({
      where: { id: conv.id },
      data: { lastMessageAt: new Date(), deletedByA: false, deletedByB: false },
    });
    await prisma.notification.create({
      data: {
        userId: other.id,
        type: "NEW_MESSAGE",
        title: "New message",
        body: body.slice(0, 80),
        link: "/messages",
      },
    });

    res.status(201).json({ message: { id: message.id, senderId: message.senderId, body: message.body, createdAt: message.createdAt } });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const conv = await loadOwnedConversation(req.params.id, req.userId!);
    const isA = conv.userAId === req.userId;
    await prisma.conversation.update({
      where: { id: conv.id },
      data: isA ? { deletedByA: true } : { deletedByB: true },
    });
    res.json({ ok: true });
  })
);

router.post(
  "/start/:otherUserId",
  asyncHandler(async (req, res) => {
    const otherUserId = req.params.otherUserId;
    if (otherUserId === req.userId) throw forbidden("You can't message yourself");
    const other = await prisma.user.findUnique({ where: { id: otherUserId } });
    if (!other || other.deletedAt) throw notFound("User not found");
    if (await isBlockedEitherWay(req.userId!, otherUserId)) throw forbidden("You can't message this user");

    const [userAId, userBId] = [req.userId!, otherUserId].sort();
    const conv = await prisma.conversation.upsert({
      where: { userAId_userBId: { userAId, userBId } },
      update: { deletedByA: false, deletedByB: false },
      create: { userAId, userBId },
    });
    res.json({ conversationId: conv.id });
  })
);

export default router;
