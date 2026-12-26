import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NoteEditor } from './NoteEditor';
import { NoteList } from './NoteList';
import { NotesStore } from '../stores/NotesStore';
import { NotesStoreProvider } from '../context/NotesStoreContext';
import * as api from '../api/notes';
import { Note } from '../types/note';

vi.mock('../api/notes');

const makeNote = (tags: string[]): Note => ({
  id: '1',
  title: '제목1',
  content: '내용',
  tags,
  isFavorite: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

// 편집 화면과 목록을 같은 스토어로 함께 렌더링해 저장 전후의 목록 반영을 확인한다
async function renderEditorWithList() {
  vi.mocked(api.fetchNotes).mockResolvedValue([makeNote(['a'])]);
  const store = new NotesStore();
  await store.fetchNotes();
  await act(async () => {
    render(
      <NotesStoreProvider store={store}>
        <NoteList selectedNoteId="1" onSelect={vi.fn()} onDeleted={vi.fn()} />
        <NoteEditor selectedNoteId="1" isCreating={false} onDone={vi.fn()} />
      </NotesStoreProvider>,
    );
  });
}

describe('태그 저장과 목록 반영', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('저장 전에는 목록과 필터 목록에 반영되지 않고, 저장하면 반영된다', async () => {
    await renderEditorWithList();
    vi.mocked(api.updateNote).mockResolvedValue(makeNote(['a', 'b']));

    await userEvent.type(screen.getByRole('textbox', { name: '태그 입력' }), 'b{Enter}');

    // 편집 화면에는 칩이 보이지만 필터 목록(allTags)에는 아직 없다
    expect(screen.getByText('#b')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '#b' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(await screen.findByRole('button', { name: '#b' })).toBeInTheDocument();
    // 목록의 NoteItem, 필터 칩, 편집 화면 칩에 모두 나타난다
    expect(screen.getAllByText('#b').length).toBeGreaterThanOrEqual(2);
  });
});
