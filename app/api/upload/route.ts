import { NextResponse } from 'next/server';
import { writeFile, readFile, mkdir } from 'fs/promises';
import path from 'path';

export async function POST(request: Request) {
  try {
    const data = await request.formData();
    const file: File | null = data.get('file') as unknown as File;

    if (!file) {
      return NextResponse.json({ success: false, message: '无文件' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 1. 确保存储目录存在
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    try { await mkdir(uploadDir, { recursive: true }); } catch (e) {}

    // 2. 保存文件 (为了持久化)
    const uniqueName = `${Date.now()}-${file.name}`;
    const filePath = path.join(uploadDir, uniqueName);
    await writeFile(filePath, buffer);

    // 3. 🌟 核心升级：尝试读取文件内容 (仅限文本类文件)
    let fileContent = "";
    const ext = path.extname(file.name).toLowerCase();

    // 支持读取的扩展名列表 (TXT, MD, 代码文件, CSV, JSON等)
    const textExtensions = ['.txt', '.md', '.csv', '.json', '.js', '.ts', '.py', '.java', '.html', '.css', '.log', '.xml', '.yml'];

    if (textExtensions.includes(ext)) {
        try {
            // 读取文件内容 (UTF-8)
            fileContent = await readFile(filePath, 'utf-8');
            // 简单的截断保护：防止文件过大撑爆 Token (例如限制前 20000 字符)
            if (fileContent.length > 20000) {
                fileContent = fileContent.slice(0, 20000) + "\n...[文件过长，仅截取前2万字]...";
            }
        } catch (readError) {
            console.error("读取文件内容失败:", readError);
            fileContent = "无法读取此文件内容，可能是二进制文件。";
        }
    } else {
        fileContent = `[这是一个 ${ext} 文件，系统暂不支持直接读取其内容，请仅根据文件名回答]`;
    }

    // 4. 返回 路径 + 内容
    return NextResponse.json({
      success: true,
      url: `/uploads/${uniqueName}`,
      name: file.name,
      content: fileContent // 👈 把内容传回给前端
    });

  } catch (error) {
    console.error('上传失败:', error);
    return NextResponse.json({ success: false, message: '上传失败' }, { status: 500 });
  }
}