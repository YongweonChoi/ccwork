export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  // ❌ tags 필드는 아직 없음 — 강의에서 추가할 것
}

// 생성/수정 시 클라이언트가 입력하는 필드 (id와 타임스탬프는 제외)
export type NoteInput = Omit<Note, 'id' | 'createdAt' | 'updatedAt'>;
