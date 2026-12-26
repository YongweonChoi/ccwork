import { Note, NoteInput } from '../types/note';

const API_URL = 'http://localhost:3001';

// 필드 도입 전에 저장된 노트(tags, isFavorite 없음)나 db.json을 직접 고친 잘못된 값도 안전하게 다루도록 보정
type StoredNote = Omit<Note, 'tags' | 'isFavorite'> & { tags?: string[]; isFavorite?: unknown };

function normalizeNote(note: StoredNote): Note {
  // isFavorite는 true일 때만 인정한다 ("true", 1, null, 필드 없음은 모두 false)
  return { ...note, tags: note.tags ?? [], isFavorite: note.isFavorite === true };
}

export async function fetchNotes(): Promise<Note[]> {
  const res = await fetch(`${API_URL}/notes`);
  if (!res.ok) throw new Error('노트 목록을 불러오지 못했습니다');
  const notes: StoredNote[] = await res.json();
  return notes.map(normalizeNote);
}

export async function createNote(note: NoteInput): Promise<Note> {
  const now = new Date().toISOString();
  const res = await fetch(`${API_URL}/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...note, createdAt: now, updatedAt: now }),
  });
  if (!res.ok) throw new Error('노트를 생성하지 못했습니다');
  return normalizeNote(await res.json());
}

export async function updateNote(id: string, updates: Partial<NoteInput>): Promise<Note> {
  const res = await fetch(`${API_URL}/notes/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...updates, updatedAt: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error('노트를 수정하지 못했습니다');
  return normalizeNote(await res.json());
}

export async function deleteNote(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/notes/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('노트를 삭제하지 못했습니다');
}
