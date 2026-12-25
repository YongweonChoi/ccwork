import { ReactNode } from 'react';

interface LayoutProps {
  onNewNote: () => void;
  sidebar: ReactNode;
  main: ReactNode;
}

export function Layout({ onNewNote, sidebar, main }: LayoutProps) {
  return (
    <div className="h-screen flex flex-col bg-surface">
      {/* 헤더: 테두리/그림자 없이 배경색 차이로 구분 */}
      <header className="bg-surface-container-lowest px-4 sm:px-6 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-on-surface font-display">📝 Notes</h1>
        <button
          onClick={onNewNote}
          className="btn-primary px-4 py-2 rounded-md text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          + 새 노트
        </button>
      </header>

      {/* 바디: 모바일은 세로, md 이상은 사이드바/메인 가로 배치 */}
      <div className="flex flex-col md:flex-row flex-1 min-h-0">
        {/* 사이드바: 테두리 없이 surface_container_low 로 메인과 구분 */}
        <div className="w-full md:w-72 max-h-48 md:max-h-none overflow-y-auto bg-surface-container-low p-3 space-y-2 shrink-0">
          {sidebar}
        </div>

        {/* 메인 */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">{main}</div>
      </div>
    </div>
  );
}
