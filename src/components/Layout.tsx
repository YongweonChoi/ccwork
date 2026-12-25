import { ReactNode } from 'react';

interface LayoutProps {
  onNewNote: () => void;
  sidebar: ReactNode;
  main: ReactNode;
}

export function Layout({ onNewNote, sidebar, main }: LayoutProps) {
  return (
    <div className="h-screen flex flex-col bg-background">
      {/* 헤더 */}
      <header className="bg-card border-b border-border px-4 sm:px-6 py-4 flex items-center justify-between shadow-header">
        <h1 className="text-2xl font-bold text-foreground font-display">📝 Notes</h1>
        <button
          onClick={onNewNote}
          className="bg-foreground text-card px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-75 transition-opacity cursor-pointer"
        >
          + 새 노트
        </button>
      </header>

      {/* 바디: 모바일은 세로, md 이상은 사이드바/메인 가로 배치 */}
      <div className="flex flex-col md:flex-row flex-1 min-h-0">
        {/* 사이드바 */}
        <div className="w-full md:w-72 max-h-48 md:max-h-none border-b md:border-b-0 md:border-r border-border overflow-y-auto bg-muted/50 p-3 space-y-2 shrink-0">
          {sidebar}
        </div>

        {/* 메인 */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">{main}</div>
      </div>
    </div>
  );
}
