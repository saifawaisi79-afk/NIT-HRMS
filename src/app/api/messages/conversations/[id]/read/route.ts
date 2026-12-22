import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyRole } from "@/lib/api-auth";

export const PATCH = requireAnyRole(async (req: NextRequest, _role, auth) => {
  try {
    const userId = auth.user.id;
    const segments = req.nextUrl.pathname.split("/");
    const convId = segments.at(-2);

    if (!convId) {
      return NextResponse.json({ success: false, error: "Conversation ID required." }, { status: 400 });
    }

    const member = await prisma.conversationMember.findFirst({
      where: { conversationId: convId, userId },
    });

    if (!member) {
      return NextResponse.json({ success: false, error: "Access denied." }, { status: 403 });
    }

    const now = new Date();
    const unreadMessages = await prisma.message.findMany({
      where: {
        conversationId: convId,
        deletedAt: null,
        senderId: { not: userId },
        readBy: { none: { userId } },
      },
      select: { id: true },
    });

    if (unreadMessages.length > 0) {
      await Promise.all(
        unreadMessages.map((m) =>
          prisma.messageRead.upsert({
            where: { messageId_userId: { messageId: m.id, userId } },
            update: { readAt: now },
            create: { messageId: m.id, userId, readAt: now },
          })
        )
      );
    }

    await prisma.conversationMember.update({
      where: { conversationId_userId: { conversationId: convId, userId } },
      data: { lastReadAt: now },
    });

    return NextResponse.json({
      success: true,
      markedCount: unreadMessages.length,
    });
  } catch (error) {
    console.error("[read PATCH]", error);
    return NextResponse.json({ success: false, error: "Failed to mark messages as read." }, { status: 500 });
  }
});
