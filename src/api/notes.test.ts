import { describe, it, expect, vi, afterEach } from 'vitest';
import { createNote, fetchNotes, updateNote } from './notes';

describe('api/notes normalizeNote', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('tags 필드가 없는 기존 노트는 빈 배열로 보정한다', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          { id: '1', title: '옛 노트', content: '', createdAt: 'a', updatedAt: 'a' },
          { id: '2', title: '새 노트', content: '', tags: ['x'], createdAt: 'a', updatedAt: 'a' },
        ],
      }),
    );

    const notes = await fetchNotes();

    expect(notes[0].tags).toEqual([]);
    expect(notes[1].tags).toEqual(['x']);
  });

  it('isFavorite는 true만 유지하고 필드가 없으면 false로 보정한다', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          { id: '1', title: 'a', content: '', createdAt: 'a', updatedAt: 'a' },
          { id: '2', title: 'b', content: '', isFavorite: true, createdAt: 'a', updatedAt: 'a' },
        ],
      }),
    );

    const notes = await fetchNotes();

    expect(notes[0].isFavorite).toBe(false);
    expect(notes[1].isFavorite).toBe(true);
  });

  it.each([
    ['null', null],
    ['문자열 "true"', 'true'],
    ['숫자 1', 1],
    ['false', false],
  ])('isFavorite가 %s이면 false로 보정한다', async (_label, value) => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          { id: '1', title: 'a', content: '', isFavorite: value, createdAt: 'a', updatedAt: 'a' },
        ],
      }),
    );

    const notes = await fetchNotes();

    expect(notes[0].isFavorite).toBe(false);
  });

  it('생성·수정 응답의 isFavorite도 같은 규칙으로 보정한다', async () => {
    const base = { id: '1', title: 'a', content: '', createdAt: 'a', updatedAt: 'a' };
    const responses = [{ ...base }, { ...base, isFavorite: 'true' }, { ...base, isFavorite: true }];
    const fetchMock = vi.fn();
    responses.forEach((body) =>
      fetchMock.mockResolvedValueOnce({ ok: true, json: async () => body }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const created = await createNote({ title: 'a', content: '', tags: [], isFavorite: false });
    const updatedInvalid = await updateNote('1', { title: 'a' });
    const updatedValid = await updateNote('1', { isFavorite: true });

    expect(created.isFavorite).toBe(false);
    expect(updatedInvalid.isFavorite).toBe(false);
    expect(updatedValid.isFavorite).toBe(true);
  });

  it('생성·수정 응답에 tags가 없어도 빈 배열로 보정한다', async () => {
    const stored = { id: '1', title: '옛 노트', content: '', createdAt: 'a', updatedAt: 'a' };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => stored }));

    const created = await createNote({
      title: '옛 노트',
      content: '',
      tags: [],
      isFavorite: false,
    });
    const updated = await updateNote('1', { title: '옛 노트' });

    expect(created.tags).toEqual([]);
    expect(updated.tags).toEqual([]);
  });
});
