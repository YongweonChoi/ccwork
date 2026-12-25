import { makeAutoObservable, runInAction } from 'mobx';
import { Note, NoteInput } from '../types/note';
import * as api from '../api/notes';

// 서버 데이터(노트 목록)를 보관하는 전역 스토어
export class NotesStore {
  notes: Note[] = [];
  loading = true;
  error: string | null = null;

  constructor() {
    // 구조 분해로 꺼낸 액션도 this가 유지되도록 autoBind 사용
    makeAutoObservable(this, {}, { autoBind: true });
  }

  // 전체 노트의 태그 목록 (중복 제거, 가나다순)
  get allTags(): string[] {
    return [...new Set(this.notes.flatMap((note) => note.tags))].sort();
  }

  async fetchNotes() {
    try {
      const notes = await api.fetchNotes();
      runInAction(() => {
        this.notes = notes;
      });
    } catch (e) {
      console.error(e);
      runInAction(() => {
        this.error = e instanceof Error ? e.message : '노트를 불러오지 못했습니다';
      });
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }

  // 아래 액션은 에러를 catch하지 않고 호출자에게 전파한다 (서버 응답 후 상태 반영)
  async createNote(note: NoteInput) {
    const newNote = await api.createNote(note);
    runInAction(() => {
      this.notes = [...this.notes, newNote];
    });
  }

  async updateNote(id: string, updates: Partial<NoteInput>) {
    const updated = await api.updateNote(id, updates);
    runInAction(() => {
      this.notes = this.notes.map((n) => (n.id === id ? updated : n));
    });
  }

  async deleteNote(id: string) {
    await api.deleteNote(id);
    runInAction(() => {
      this.notes = this.notes.filter((n) => n.id !== id);
    });
  }
}
