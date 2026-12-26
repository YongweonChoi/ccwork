import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NoteList } from './NoteList';
import { NotesStore } from '../stores/NotesStore';
import { NotesStoreProvider } from '../context/NotesStoreContext';
import * as api from '../api/notes';
import { Note } from '../types/note';

vi.mock('../api/notes');

const makeNote = (id: string, tags: string[], isFavorite = false): Note => ({
  id,
  title: `제목${id}`,
  content: '',
  tags,
  isFavorite,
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

describe('NoteList 즐겨찾기 토글', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  // 목록 순서대로 n번째 노트의 별 버튼
  const starOf = (index: number) => screen.getAllByRole('button', { name: /^즐겨찾기 / })[index];

  it('즐겨찾기를 켜면 updateNote(id, { isFavorite: true })를 호출하고 응답 후 ★로 바뀐다', async () => {
    await renderList([makeNote('1', []), makeNote('2', [])]);
    vi.mocked(api.updateNote).mockResolvedValue(makeNote('1', [], true));

    await userEvent.click(starOf(0));

    expect(api.updateNote).toHaveBeenCalledWith('1', { isFavorite: true });
    expect(await screen.findByRole('button', { name: '즐겨찾기 해제' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('즐겨찾기를 끄면 updateNote(id, { isFavorite: false })를 호출하고 응답 후 ☆로 바뀐다', async () => {
    await renderList([makeNote('1', [], true)]);
    vi.mocked(api.updateNote).mockResolvedValue(makeNote('1', [], false));

    await userEvent.click(screen.getByRole('button', { name: '즐겨찾기 해제' }));

    expect(api.updateNote).toHaveBeenCalledWith('1', { isFavorite: false });
    expect(await screen.findByRole('button', { name: '즐겨찾기 추가' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('해당 노트만 갱신하고 다른 노트의 별은 그대로다', async () => {
    await renderList([makeNote('1', []), makeNote('2', [])]);
    vi.mocked(api.updateNote).mockResolvedValue(makeNote('1', [], true));

    await userEvent.click(starOf(0));
    await screen.findByRole('button', { name: '즐겨찾기 해제' });

    const pressed = screen
      .getAllByRole('button', { name: /^즐겨찾기 / })
      .map((b) => b.getAttribute('aria-pressed'));
    expect(pressed).toEqual(['true', 'false']);
  });

  it('서버 응답 전에는 별 상태를 바꾸지 않는다 (낙관적 업데이트 아님)', async () => {
    await renderList([makeNote('1', [])]);
    let resolveUpdate!: (note: Note) => void;
    vi.mocked(api.updateNote).mockReturnValue(
      new Promise<Note>((resolve) => {
        resolveUpdate = resolve;
      }),
    );

    await userEvent.click(starOf(0));

    expect(screen.getByRole('button', { name: '즐겨찾기 추가' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    await act(async () => {
      resolveUpdate(makeNote('1', [], true));
    });

    expect(screen.getByRole('button', { name: '즐겨찾기 해제' })).toBeInTheDocument();
  });

  it('즐겨찾기를 바꾸면 응답의 updatedAt이 수정일에 반영된다', async () => {
    await renderList([makeNote('1', [])]);
    vi.mocked(api.updateNote).mockResolvedValue({
      ...makeNote('1', [], true),
      updatedAt: '2026-02-03T00:00:00.000Z',
    });

    await userEvent.click(starOf(0));

    expect(await screen.findByText('2026. 2. 3.')).toBeInTheDocument();
  });

  it('별 버튼을 눌러도 노트 선택(onSelect)은 일어나지 않는다', async () => {
    vi.mocked(api.fetchNotes).mockResolvedValue([makeNote('1', [])]);
    vi.mocked(api.updateNote).mockResolvedValue(makeNote('1', [], true));
    const store = new NotesStore();
    await store.fetchNotes();
    const onSelect = vi.fn();
    await act(async () => {
      render(
        <NotesStoreProvider store={store}>
          <NoteList selectedNoteId={null} onSelect={onSelect} onDeleted={vi.fn()} />
        </NotesStoreProvider>,
      );
    });

    await userEvent.click(starOf(0));

    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe('NoteList 즐겨찾기 요청 중·실패 처리', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const starOf = (index: number) => screen.getAllByRole('button', { name: /^즐겨찾기 / })[index];

  // 응답을 직접 제어할 수 있는 보류 중인 updateNote
  function mockPendingUpdate() {
    let resolveUpdate!: (note: Note) => void;
    let rejectUpdate!: (error: Error) => void;
    vi.mocked(api.updateNote).mockReturnValueOnce(
      new Promise<Note>((resolve, reject) => {
        resolveUpdate = resolve;
        rejectUpdate = reject;
      }),
    );
    return {
      resolveUpdate: (n: Note) => resolveUpdate(n),
      rejectUpdate: (e: Error) => rejectUpdate(e),
    };
  }

  it('요청 중에는 해당 노트의 별 버튼만 비활성화된다', async () => {
    await renderList([makeNote('1', []), makeNote('2', [])]);
    mockPendingUpdate();

    await userEvent.click(starOf(0));

    expect(starOf(0)).toBeDisabled();
    expect(starOf(1)).toBeEnabled();
  });

  it('요청 중에 다시 눌러도 추가 요청을 보내지 않는다', async () => {
    await renderList([makeNote('1', [])]);
    mockPendingUpdate();

    await userEvent.click(starOf(0));
    await userEvent.click(starOf(0));
    await userEvent.click(starOf(0));

    expect(api.updateNote).toHaveBeenCalledTimes(1);
  });

  it('요청이 성공하면 버튼이 다시 활성화되고 새 상태가 표시된다', async () => {
    await renderList([makeNote('1', [])]);
    const { resolveUpdate } = mockPendingUpdate();

    await userEvent.click(starOf(0));
    await act(async () => {
      resolveUpdate(makeNote('1', [], true));
    });

    expect(starOf(0)).toBeEnabled();
    expect(starOf(0)).toHaveAttribute('aria-pressed', 'true');
  });

  it('요청이 실패하면 별 상태는 그대로이고 console.error로만 알리며 버튼은 다시 활성화된다', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    await renderList([makeNote('1', [])]);
    const { rejectUpdate } = mockPendingUpdate();

    await userEvent.click(starOf(0));
    await act(async () => {
      rejectUpdate(new Error('노트를 수정하지 못했습니다'));
    });

    expect(starOf(0)).toHaveAttribute('aria-pressed', 'false');
    expect(starOf(0)).toBeEnabled();
    expect(errorSpy).toHaveBeenCalled();
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it('실패한 뒤 다시 눌러 성공하면 상태가 바뀐다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await renderList([makeNote('1', [])]);
    vi.mocked(api.updateNote)
      .mockRejectedValueOnce(new Error('노트를 수정하지 못했습니다'))
      .mockResolvedValueOnce(makeNote('1', [], true));

    await userEvent.click(starOf(0));
    await userEvent.click(starOf(0));

    expect(api.updateNote).toHaveBeenCalledTimes(2);
    expect(await screen.findByRole('button', { name: '즐겨찾기 해제' })).toBeEnabled();
  });
});
