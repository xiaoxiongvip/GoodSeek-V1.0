import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// 获取会话列表 (包含消息以便前端初始化)
export async function GET() {
  const chats = await prisma.conversation.findMany({
    orderBy: { updatedAt: 'desc' },
    include: { messages: true }, // 把消息也查出来
  });
  return NextResponse.json(chats);
}

// 新建会话
export async function POST(request: Request) {
  const body = await request.json();
  const chat = await prisma.conversation.create({
    data: {
      title: body.title || '新对话',
      categoryId: body.categoryId, // 支持分类
    },
    include: { messages: true },
  });
  return NextResponse.json(chat);
}