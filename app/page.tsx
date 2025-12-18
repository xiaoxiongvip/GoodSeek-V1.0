'use client';

import { useEffect } from 'react';
import { useChatStore } from '@/store/chatStore';
import Sidebar from '@/components/Sidebar';
import ChatArea from '@/components/ChatArea';
import RightPanel from '@/components/RightPanel';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const { init, isLoading } = useChatStore();

  // 组件挂载时，从数据库加载数据
  useEffect(() => {
    init();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3 text-gray-500">
          <Loader2 className="animate-spin" size={32} />
          <span className="text-sm font-medium">正在连接 NAS 数据库...</span>
        </div>
      </div>
    );
  }

  return (
    <main className="flex h-screen w-screen overflow-hidden bg-white text-gray-900 font-sans">
      <Sidebar />
      <ChatArea />
      <RightPanel />
    </main>
  );
}