import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyRole } from "@/lib/api-auth";
import { canMessage, MessagingRole } from "@/lib/messaging-permissions";

export const GET = requireAnyRole(async (_req: NextRequest, _role, auth) => {
  try {
    const userId = auth.user.id;

    const conversations = await prisma.conversation.findMany({
      where: {
        members: {
          some: { userId },
        },
      },
      include: {
        members: {
          select: {
            userId: true,
            displayName: true,
            avatarUrl: true,
            role: true,
            lastReadAt: true,
          },
        },
        messages: {
          where: { deletedAt: null },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            id: true,
            content: true,
            senderName: true,
            senderRole: true,
            createdAt: true,
            messageType: true,
          },
        },
      },
      orderBy: { lastMessageAt: "desc" },
    });

    const enriched = await Promise.all(
      conversations.map(async (conv) => {
        const member = conv.members.find((m) => m.userId === userId);
        const lastReadAt = member?.lastReadAt;

        const unreadCount = await prisma.message.count({
          where: {
            conversationId: conv.id,
            deletedAt: null,
            senderId: { not: userId },
            ...(lastReadAt ? { createdAt: { gt: lastReadAt } } : {}),
          },
        });

        const otherMembers = conv.members.filter((m) => m.userId !== userId);
        const lastMsg = conv.messages[0] ?? null;

        return {
          id: conv.id,
          type: conv.type,
          title: conv.title,
          isAnnouncement: conv.isAnnouncement,
          lastMessageAt: conv.lastMessageAt,
          lastMessagePreview: conv.lastMessagePreview,
          createdAt: conv.createdAt,
          updatedAt: conv.updatedAt,
          otherMembers,
          allMembers: conv.members,
          lastMessage: lastMsg,
          unreadCount,
        };
      })
    );

    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    console.error("[conversations GET]", error);
    return NextResponse.json({ success: false, error: "Failed to fetch conversations." }, { status: 500 });
  }
});

export const POST = requireAnyRole(async (req: NextRequest, role, auth) => {
  try {
    const userId = auth.user.id;
    const displayName = auth.user.name;
    const avatarUrl = auth.user.avatarUrl || null;

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ success: false, error: "Invalid request body." }, { status: 400 });
    }
    const { type, title, recipientId, recipientRole, recipientName, recipientAvatar, members } = body;

    if (!type || !["direct", "group", "announcement"].includes(type)) {
      return NextResponse.json({ success: false, error: "Invalid conversation type." }, { status: 400 });
    }

    const senderRole = role as MessagingRole;

    if (type === "direct") {
      if (!recipientId || !recipientRole) {
        return NextResponse.json({ success: false, error: "Recipient info required." }, { status: 400 });
      }

      if (!canMessage(senderRole, recipientRole as MessagingRole)) {
        return NextResponse.json(
          { success: false, error: `Role '${role}' cannot message '${recipientRole}'.` },
          { status: 403 }
        );
      }

      const recipientUser = await prisma.user.findUnique({
        where: { id: recipientId },
        select: { id: true, name: true, avatarUrl: true, status: true },
      });

      if (!recipientUser || recipientUser.status !== "ACTIVE") {
        return NextResponse.json({ success: false, error: "Recipient account not found." }, { status: 404 });
      }

      const existing = await prisma.conversation.findFirst({
        where: {
          type: "direct",
          members: { every: { userId: { in: [userId, recipientId] } } },
        },
        include: {
          members: { select: { userId: true, displayName: true, role: true, avatarUrl: true, lastReadAt: true } },
        },
      });

      if (existing) {
        return NextResponse.json({ success: true, data: existing, alreadyExists: true });
      }

      const conv = await prisma.conversation.create({
        data: {
          type: "direct",
          createdBy: userId,
          createdByRole: role,
          members: {
            create: [
              { userId, role, displayName, avatarUrl },
              {
                userId: recipientUser.id,
                role: recipientRole,
                displayName: recipientUser.name || recipientName || recipientUser.id,
                avatarUrl: recipientUser.avatarUrl || recipientAvatar || null,
              },
            ],
          },
        },
        include: {
          members: { select: { userId: true, displayName: true, role: true, avatarUrl: true, lastReadAt: true } },
        },
      });

      return NextResponse.json({ success: true, data: conv });
    }

    if (!members || !Array.isArray(members) || members.length === 0) {
      return NextResponse.json({ success: false, error: "Group members required." }, { status: 400 });
    }

    for (const m of members) {
      if (m.userId !== userId && !canMessage(senderRole, m.role as MessagingRole)) {
        return NextResponse.json(
          { success: false, error: `Cannot add role '${m.role}' to this conversation.` },
          { status: 403 }
        );
      }
    }

    const hasCreator = members.some((m: { userId: string }) => m.userId === userId);
    const allMembers = hasCreator
      ? members
      : [{ userId, role, displayName, avatarUrl, isAdmin: true }, ...members];

    const conv = await prisma.conversation.create({
      data: {
        type,
        title: title || "Group Conversation",
        createdBy: userId,
        createdByRole: role,
        isAnnouncement: type === "announcement",
        members: {
          create: allMembers.map(
            (m: { userId: string; role: string; displayName: string; avatarUrl?: string; isAdmin?: boolean }) => ({
              userId: m.userId,
              role: m.role,
              displayName: m.displayName,
              avatarUrl: m.avatarUrl || null,
              isAdmin: m.isAdmin || m.userId === userId,
            })
          ),
        },
      },
      include: {
        members: { select: { userId: true, displayName: true, role: true, avatarUrl: true, lastReadAt: true } },
      },
    });

    await prisma.message.create({
      data: {
        conversationId: conv.id,
        senderId: userId,
        senderRole: role,
        senderName: displayName,
        content: `${displayName} created "${conv.title}"`,
        messageType: "system",
      },
    });

    return NextResponse.json({ success: true, data: conv });
  } catch (error) {
    console.error("[conversations POST]", error);
    return NextResponse.json({ success: false, error: "Failed to create conversation." }, { status: 500 });
  }
});
