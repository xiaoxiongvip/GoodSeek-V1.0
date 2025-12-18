import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// ⚠️ 关键修复：params 类型定义为 Promise
type Props = {
  params: Promise<{ id: string }>;
};

// 删除对话
export async function DELETE(
  request: Request,
  { params }: Props // 👈 接收 Promise
) {
  try {
    const { id } = await params; // 👈 必须加 await 才能拿到 ID

    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

    await prisma.conversation.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("删除失败:", error);
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}

// 修改对话 (重命名、置顶、移动分类)
export async function PATCH(
  request: Request,
  { params }: Props // 👈 接收 Promise
) {
  try {
    const { id } = await params; // 👈 必须加 await
    const body = await request.json();

    console.log(`正在更新对话 ${id}，数据:`, body);

    const updateData: any = {};
    if (typeof body.title !== 'undefined') updateData.title = body.title;
    if (typeof body.isPinned !== 'undefined') updateData.isPinned = body.isPinned;
    if (typeof body.categoryId !== 'undefined') updateData.categoryId = body.categoryId;

    const chat = await prisma.conversation.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(chat);
  } catch (error) {
    console.error("更新失败:", error);
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}