import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  const body = await request.json();

  // 保存一条新消息
  const msg = await prisma.message.create({
    data: {
      content: body.content,
      role: body.role,
      tokenCount: body.tokenCount || 0,
      conversationId: body.conversationId,
    },
  });

  // 同时更新会话的“最后更新时间”，让它排到最前面
  await prisma.conversation.update({
    where: { id: body.conversationId },
    data: { updatedAt: new Date() },
  });

  return NextResponse.json(msg);
}