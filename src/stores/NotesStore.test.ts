import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NotesStore } from './NotesStore';
import * as api from '../api/notes';
import { Note } from '../types/note';

vi.mock('../api/notes');

const makeNote = (id: string, tags: string[] = []): Note => ({
  id,
  title: `제목${id}`,
  content: '',
  tags,
  isFavorite: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

describe('NotesStore', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('fetchNotes 성공 시 notes를 채우고 loading을 해제한다', async () => {
    vi.mocked(api.fetchNotes).mockResolvedValue([makeNote('1')]);
    const store = new NotesStore();

    await store.fetchNotes();

    expect(store.notes).toHaveLength(1);
    expect(store.loading).toBe(false);
    expect(store.error).toBeNull();
  });

  it('fetchNotes 실패 시 error를 저장하고 loading을 해제한다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(api.fetchNotes).mockRejectedValue(new Error('노트 목록을 불러오지 못했습니다'));
    const store = new NotesStore();

    await store.fetchNotes();

    expect(store.error).toBe('노트 목록을 불러오지 못했습니다');
    expect(store.loading).toBe(false);
  });

  it('updateNote가 실패하면 notes를 바꾸지 않고 에러를 호출자에게 전파한다', async () => {
    vi.mocked(api.fetchNotes).mockResolvedValue([makeNote('1'), makeNote('2')]);
    const store = new NotesStore();
    await store.fetchNotes();
    const before = store.notes;
    vi.mocked(api.updateNote).mockRejectedValue(new Error('노트를 수정하지 못했습니다'));

    await expect(store.updateNote('1', { isFavorite: true })).rejects.toThrow(
      '노트를 수정하지 못했습니다',
    );

    expect(store.notes).toBe(before);
    expect(store.notes.map((n) => n.isFavorite)).toEqual([false, false]);
  });

  it('createNote / updateNote / deleteNote가 서버 응답 후 상태를 반영한다', async () => {
    const store = new NotesStore();
    vi.mocked(api.createNote).mockResolvedValue(makeNote('1'));
    await store.createNote({ title: '제목1', content: '', tags: [], isFavorite: false });
    expect(store.notes.map((n) => n.id)).toEqual(['1']);

    vi.mocked(api.updateNote).mockResolvedValue({ ...makeNote('1'), title: '수정됨' });
    await store.updateNote('1', { title: '수정됨' });
    expect(store.notes[0].title).toBe('수정됨');

    vi.mocked(api.deleteNote).mockResolvedValue(undefined);
    await store.deleteNote('1');
    expect(store.notes).toHaveLength(0);
  });

  it('액션 실패 시 에러를 전파하고 상태는 바뀌지 않는다', async () => {
    const store = new NotesStore();
    vi.mocked(api.createNote).mockRejectedValue(new Error('노트를 생성하지 못했습니다'));

    await expect(
      store.createNote({ title: 'a', content: '', tags: [], isFavorite: false }),
    ).rejects.toThrow('노트를 생성하지 못했습니다');
    expect(store.notes).toHaveLength(0);
  });

  it('allTags는 중복을 제거하고 가나다순으로 정렬한다', async () => {
    vi.mocked(api.fetchNotes).mockResolvedValue([
      makeNote('1', ['react', 'ts']),
      makeNote('2', ['ts', 'mobx']),
    ]);
    const store = new NotesStore();

    await store.fetchNotes();

    expect(store.allTags).toEqual(['mobx', 'react', 'ts']);
  });

  it('구조 분해한 액션도 this가 유지된다 (autoBind)', async () => {
    vi.mocked(api.createNote).mockResolvedValue(makeNote('1'));
    const store = new NotesStore();
    const { createNote } = store;

    await createNote({ title: '제목1', content: '', tags: [], isFavorite: false });

    expect(store.notes).toHaveLength(1);
  });
});
