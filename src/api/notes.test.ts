import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchNotes } from './notes';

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
});
