export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  // 즐겨찾기 여부 (서버 응답은 normalizeNote에서 true일 때만 true로 인정)
  isFavorite: boolean;
}

// 생성/수정 시 클라이언트가 입력하는 필드 (id와 타임스탬프는 제외)
export type NoteInput = Omit<Note, 'id' | 'createdAt' | 'updatedAt'>;
