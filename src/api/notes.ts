import { Note, NoteInput } from '../types/note';

const API_URL = 'http://localhost:3001';

export async function fetchNotes(): Promise<Note[]> {
  const res = await fetch(`${API_URL}/notes`);
  if (!res.ok) throw new Error('노트 목록을 불러오지 못했습니다');
  return res.json();
}

export async function createNote(note: NoteInput): Promise<Note> {
  const now = new Date().toISOString();
  const res = await fetch(`${API_URL}/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...note, createdAt: now, updatedAt: now }),
  });
  if (!res.ok) throw new Error('노트를 생성하지 못했습니다');
  return res.json();
}

export async function updateNote(id: string, updates: Partial<NoteInput>): Promise<Note> {
  const res = await fetch(`${API_URL}/notes/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...updates, updatedAt: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error('노트를 수정하지 못했습니다');
  return res.json();
}

export async function deleteNote(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/notes/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('노트를 삭제하지 못했습니다');
}
