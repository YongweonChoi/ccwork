import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NoteList } from './NoteList';
import { NotesStore } from '../stores/NotesStore';
import { NotesStoreProvider } from '../context/NotesStoreContext';
import * as api from '../api/notes';
import { Note } from '../types/note';

vi.mock('../api/notes');

const makeNote = (id: string, tags: string[]): Note => ({
  id,
  title: `제목${id}`,
  content: '',
  tags,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

async function renderList(notes: Note[]) {
  vi.mocked(api.fetchNotes).mockResolvedValue(notes);
  const store = new NotesStore();
  await store.fetchNotes();
  await act(async () => {
    render(
      <NotesStoreProvider store={store}>
        <NoteList selectedNoteId={null} onSelect={vi.fn()} onDeleted={vi.fn()} />
      </NotesStoreProvider>,
    );
  });
  return store;
}

describe('NoteList 태그 필터 (회귀)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('같은 태그를 다시 누르거나 필터 초기화를 누르면 필터가 해제된다', async () => {
    await renderList([makeNote('1', ['a']), makeNote('2', ['b'])]);

    await userEvent.click(screen.getByRole('button', { name: '#a' }));
    expect(screen.queryByText('제목2')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '#a' }));
    expect(screen.getByText('제목2')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '#b' }));
    expect(screen.queryByText('제목1')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '필터 초기화' }));
    expect(screen.getByText('제목1')).toBeInTheDocument();
    expect(screen.getByText('제목2')).toBeInTheDocument();
  });

  it('선택한 태그를 모두 가진 노트가 없으면 안내 문구를 보여 준다', async () => {
    await renderList([makeNote('1', ['a']), makeNote('2', ['b'])]);

    await userEvent.click(screen.getByRole('button', { name: '#a' }));
    await userEvent.click(screen.getByRole('button', { name: '#b' }));

    expect(screen.getByText('선택한 태그를 모두 가진 노트가 없습니다')).toBeInTheDocument();
  });

  it('선택한 태그를 모두 가진 노트만 보여 준다 (AND)', async () => {
    vi.mocked(api.fetchNotes).mockResolvedValue([makeNote('1', ['a', 'b']), makeNote('2', ['a'])]);
    const store = new NotesStore();
    await store.fetchNotes();
    await act(async () => {
      render(
        <NotesStoreProvider store={store}>
          <NoteList selectedNoteId={null} onSelect={vi.fn()} onDeleted={vi.fn()} />
        </NotesStoreProvider>,
      );
    });

    await userEvent.click(screen.getByRole('button', { name: '#a' }));
    await userEvent.click(screen.getByRole('button', { name: '#b' }));

    expect(screen.getByText('제목1')).toBeInTheDocument();
    expect(screen.queryByText('제목2')).not.toBeInTheDocument();
  });

  it('필터 중인 태그가 수정으로 사라지면 필터에서 자동 제외된다', async () => {
    vi.mocked(api.fetchNotes).mockResolvedValue([makeNote('1', ['a']), makeNote('2', ['b'])]);
    const store = new NotesStore();
    await store.fetchNotes();
    await act(async () => {
      render(
        <NotesStoreProvider store={store}>
          <NoteList selectedNoteId={null} onSelect={vi.fn()} onDeleted={vi.fn()} />
        </NotesStoreProvider>,
      );
    });

    await userEvent.click(screen.getByRole('button', { name: '#a' }));
    expect(screen.queryByText('제목2')).not.toBeInTheDocument();

    // 노트 1에서 태그 a를 지우는 수정이 서버에 반영된 상황
    vi.mocked(api.updateNote).mockResolvedValue(makeNote('1', []));
    await act(async () => {
      await store.updateNote('1', { tags: [] });
    });

    expect(screen.getByText('제목1')).toBeInTheDocument();
    expect(screen.getByText('제목2')).toBeInTheDocument();
    expect(screen.queryByText('선택한 태그를 모두 가진 노트가 없습니다')).not.toBeInTheDocument();
  });
});
