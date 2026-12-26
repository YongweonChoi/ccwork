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

const makeNote = (tags: string[], isFavorite = false): Note => ({
  id: '1',
  title: '제목1',
  content: '내용',
  tags,
  isFavorite,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

// 편집 화면과 목록을 같은 스토어로 함께 렌더링해 저장 전후의 목록 반영을 확인한다
async function renderEditorWithList(note: Note = makeNote(['a'])) {
  vi.mocked(api.fetchNotes).mockResolvedValue([note]);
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

describe('편집 저장과 즐겨찾기 보존', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('즐겨찾기한 노트의 제목을 고쳐 저장해도 ★가 유지된다', async () => {
    const favorite = makeNote(['a'], true);
    await renderEditorWithList(favorite);
    // 서버는 PATCH로 받은 필드만 바꾸므로 isFavorite는 그대로 돌아온다
    vi.mocked(api.updateNote).mockResolvedValue({ ...favorite, title: '새 제목' });

    const title = screen.getByRole('textbox', { name: '제목' });
    await userEvent.clear(title);
    await userEvent.type(title, '새 제목');
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(api.updateNote).toHaveBeenCalledWith('1', {
      title: '새 제목',
      content: '내용',
      tags: ['a'],
    });
    expect(await screen.findByText('새 제목', { selector: 'h3' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '즐겨찾기 해제' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});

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
