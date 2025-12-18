import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type Props = { params: Promise<{ id: string }> };

// 删除单条消息
export async function DELETE(request: Request, { params }: Props) {
  try {
    const { id } = await params;
    // 删除该消息以及该消息之后的所有消息（保持对话逻辑连贯性）
    // 1. 先找到这条消息
    const targetMsg = await prisma.message.findUnique({ where: { id } });
    if (targetMsg) {
       // 2. 找到同会话中，时间晚于等于这条消息的所有消息
       await prisma.message.deleteMany({
         where: {
           conversationId: targetMsg.conversationId,
           createdAt: { gte: targetMsg.createdAt }
         }
       });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}

// 修改消息 (用于编辑用户输入)
export async function PATCH(request: Request, { params }: Props) {
  try {
    const { id } = await params;
    const body = await request.json();

    // 更新内容
    const msg = await prisma.message.update({
      where: { id },
      data: { content: body.content }
    });

    // 如果编辑了用户消息，通常需要删除它之后的所有 AI 回复，以便重新生成
    // 这里为了灵活，我们只更新当前消息，删除逻辑交给前端 Store 决定
    return NextResponse.json(msg);
  } catch (error) {
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}