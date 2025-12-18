import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// 获取所有模型
export async function GET() {
  try {
    const models = await prisma.modelConfig.findMany({ orderBy: { createdAt: 'asc' } });
    return NextResponse.json(models);
  } catch (error) {
    return NextResponse.json({ error: '获取模型失败' }, { status: 500 });
  }
}

// 新增或更新模型
export async function POST(request: Request) {
  try {
    const body = await request.json();
    // 如果有ID则更新，无ID则创建
    const model = await prisma.modelConfig.upsert({
      where: { id: body.id || 'new' },
      update: { ...body },
      create: { ...body },
    });
    return NextResponse.json(model);
  } catch (error) {
    return NextResponse.json({ error: '保存模型失败' }, { status: 500 });
  }
}

// 删除模型
export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

  await prisma.modelConfig.delete({ where: { id } });
  return NextResponse.json({ success: true });
}