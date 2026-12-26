import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NoteEditor } from './NoteEditor';
import { NotesStore } from '../stores/NotesStore';
import { NotesStoreProvider } from '../context/NotesStoreContext';
import * as api from '../api/notes';
import { Note } from '../types/note';

vi.mock('../api/notes');

const makeNote = (id: string, tags: string[] = []): Note => ({
  id,
  title: `제목${id}`,
  content: '내용',
  tags,
  isFavorite: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

async function renderEditor(
  notes: Note[],
  props: { selectedNoteId?: string | null; isCreating?: boolean } = {},
) {
  vi.mocked(api.fetchNotes).mockResolvedValue(notes);
  const store = new NotesStore();
  await store.fetchNotes();
  const onDone = vi.fn();
  const ui = (selectedNoteId: string | null, isCreating: boolean) => (
    <NotesStoreProvider store={store}>
      <NoteEditor selectedNoteId={selectedNoteId} isCreating={isCreating} onDone={onDone} />
    </NotesStoreProvider>
  );
  // Provider가 마운트 시 호출하는 fetchNotes의 비동기 갱신까지 act 안에서 끝낸다
  let view!: ReturnType<typeof render>;
  await act(async () => {
    view = render(ui(props.selectedNoteId ?? null, props.isCreating ?? false));
  });
  return {
    onDone,
    rerenderWith: (selectedNoteId: string | null, isCreating = false) =>
      view.rerender(ui(selectedNoteId, isCreating)),
    tagInput: () => screen.getByRole('textbox', { name: '태그 입력' }),
  };
}

describe('NoteEditor 태그 칩 입력', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(api.createNote).mockResolvedValue(makeNote('new'));
    vi.mocked(api.updateNote).mockResolvedValue(makeNote('1'));
  });

  it('Enter로 태그를 추가하고 입력창을 비운다', async () => {
    const { tagInput } = await renderEditor([], { isCreating: true });

    await userEvent.type(tagInput(), 'react{Enter}');

    expect(screen.getByText('#react')).toBeInTheDocument();
    expect(tagInput()).toHaveValue('');
  });

  it('쉼표로도 태그를 추가한다', async () => {
    const { tagInput } = await renderEditor([], { isCreating: true });

    await userEvent.type(tagInput(), 'react,ts,');

    expect(screen.getByText('#react')).toBeInTheDocument();
    expect(screen.getByText('#ts')).toBeInTheDocument();
    expect(tagInput()).toHaveValue('');
  });

  it('쉼표로 이어 붙여 넣으면 여러 태그로 나눠 추가한다', async () => {
    const { tagInput } = await renderEditor([], { isCreating: true });

    await userEvent.click(tagInput());
    await userEvent.paste('a, b,c');

    expect(screen.getByText('#a')).toBeInTheDocument();
    expect(screen.getByText('#b')).toBeInTheDocument();
    expect(screen.getByText('#c')).toBeInTheDocument();
  });

  it('빈 값이나 공백만 입력하고 Enter를 누르면 조용히 무시하고 입력창을 유지한다', async () => {
    const { tagInput } = await renderEditor([], { isCreating: true });

    await userEvent.type(tagInput(), '   {Enter}');

    expect(screen.queryByRole('button', { name: /태그 삭제/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(tagInput()).toHaveValue('   ');
  });

  it('중복 태그는 추가하지 않고 안내 문구를 보여 주며, 다시 입력하면 문구를 지운다', async () => {
    const { tagInput } = await renderEditor([makeNote('1', ['react'])], { selectedNoteId: '1' });

    await userEvent.type(tagInput(), 'react{Enter}');

    expect(screen.getAllByText('#react')).toHaveLength(1);
    expect(screen.getByRole('alert')).toHaveTextContent('이미 추가된 태그입니다');

    await userEvent.type(tagInput(), 'x');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('대소문자만 다른 태그는 별개로 추가한다', async () => {
    const { tagInput } = await renderEditor([makeNote('1', ['React'])], { selectedNoteId: '1' });

    await userEvent.type(tagInput(), 'react{Enter}');

    expect(screen.getByText('#React')).toBeInTheDocument();
    expect(screen.getByText('#react')).toBeInTheDocument();
  });

  it('20자를 넘는 태그는 추가하지 않고 안내 문구를 보여 주며 입력창에 남긴다', async () => {
    const { tagInput } = await renderEditor([], { isCreating: true });
    const tooLong = 'a'.repeat(21);

    await userEvent.type(tagInput(), `${tooLong}{Enter}`);

    expect(screen.queryByRole('button', { name: /태그 삭제/ })).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('태그는 20자 이하로 입력해 주세요');
    expect(tagInput()).toHaveValue(tooLong);
  });

  it('20자 태그는 추가한다', async () => {
    const { tagInput } = await renderEditor([], { isCreating: true });
    const ok = 'a'.repeat(20);

    await userEvent.type(tagInput(), `${ok}{Enter}`);

    expect(screen.getByText(`#${ok}`)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('20자를 넘는 값을 쉼표로 붙여 넣으면 유효한 태그만 추가하고 초과분은 입력창에 남긴다', async () => {
    const { tagInput } = await renderEditor([], { isCreating: true });
    const tooLong = 'b'.repeat(21);

    await userEvent.click(tagInput());
    await userEvent.paste(`react, typescript, ${tooLong}`);

    expect(screen.getByText('#react')).toBeInTheDocument();
    expect(screen.getByText('#typescript')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('태그는 20자 이하로 입력해 주세요');
    expect(tagInput()).toHaveValue(tooLong);
  });

  it('입력창에 남은 값이 20자를 넘으면 저장하지 않고 안내 문구를 보여 준다', async () => {
    const { tagInput, onDone } = await renderEditor([makeNote('1', ['a'])], {
      selectedNoteId: '1',
    });

    await userEvent.type(tagInput(), 'c'.repeat(21));
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(api.updateNote).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('태그는 20자 이하로 입력해 주세요');
  });

  it('x 버튼으로 해당 칩만 삭제한다', async () => {
    await renderEditor([makeNote('1', ['a', 'b'])], { selectedNoteId: '1' });

    await userEvent.click(screen.getByRole('button', { name: 'a 태그 삭제' }));

    expect(screen.queryByText('#a')).not.toBeInTheDocument();
    expect(screen.getByText('#b')).toBeInTheDocument();
  });

  it('가운데 칩을 삭제해도 나머지 칩의 순서가 유지되고 저장에도 반영된다', async () => {
    await renderEditor([makeNote('1', ['a', 'b', 'c'])], { selectedNoteId: '1' });

    await userEvent.click(screen.getByRole('button', { name: 'b 태그 삭제' }));

    const chips = screen.getAllByText(/^#[a-c]/).map((el) => el.textContent);
    expect(chips).toEqual(['#a×', '#c×']);

    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(api.updateNote).toHaveBeenCalledWith('1', expect.objectContaining({ tags: ['a', 'c'] }));
  });

  it('입력창이 비었을 때 Backspace로 마지막 칩을 삭제한다', async () => {
    const { tagInput } = await renderEditor([makeNote('1', ['a', 'b'])], { selectedNoteId: '1' });

    await userEvent.type(tagInput(), '{Backspace}');

    expect(screen.getByText('#a')).toBeInTheDocument();
    expect(screen.queryByText('#b')).not.toBeInTheDocument();
  });

  it('칩 추가/삭제는 저장 전에는 서버를 호출하지 않는다', async () => {
    const { tagInput } = await renderEditor([makeNote('1', ['a'])], { selectedNoteId: '1' });

    await userEvent.type(tagInput(), 'b{Enter}');
    await userEvent.click(screen.getByRole('button', { name: 'a 태그 삭제' }));

    expect(api.updateNote).not.toHaveBeenCalled();
    expect(api.createNote).not.toHaveBeenCalled();
  });

  it('저장하면 updateNote에 추가한 순서대로 tags를 포함한다', async () => {
    const { tagInput, onDone } = await renderEditor([makeNote('1', ['a'])], {
      selectedNoteId: '1',
    });

    await userEvent.type(tagInput(), 'b{Enter}c{Enter}');
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(api.updateNote).toHaveBeenCalledWith('1', {
      title: '제목1',
      content: '내용',
      tags: ['a', 'b', 'c'],
    });
    expect(onDone).toHaveBeenCalled();
  });

  it('즐겨찾기한 노트를 편집해 저장해도 isFavorite를 보내지 않아 덮어쓰지 않는다', async () => {
    await renderEditor([{ ...makeNote('1', ['a']), isFavorite: true }], { selectedNoteId: '1' });

    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(api.updateNote).toHaveBeenCalledWith('1', {
      title: '제목1',
      content: '내용',
      tags: ['a'],
    });
  });

  it('신규 노트 저장 시 createNote에 tags를 포함한다', async () => {
    const { tagInput } = await renderEditor([], { isCreating: true });

    await userEvent.type(screen.getByPlaceholderText('제목'), '새 제목');
    await userEvent.type(tagInput(), 'react{Enter}');
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(api.createNote).toHaveBeenCalledWith({
      title: '새 제목',
      content: '',
      tags: ['react'],
      isFavorite: false,
    });
  });

  it('태그를 모두 삭제한 뒤 저장하면 tags가 빈 배열이다', async () => {
    await renderEditor([makeNote('1', ['a'])], { selectedNoteId: '1' });

    await userEvent.click(screen.getByRole('button', { name: 'a 태그 삭제' }));
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(api.updateNote).toHaveBeenCalledWith('1', expect.objectContaining({ tags: [] }));
  });

  it('입력창에 남은 값도 태그로 확정해 저장에 포함한다', async () => {
    const { tagInput } = await renderEditor([makeNote('1', ['a'])], { selectedNoteId: '1' });

    await userEvent.type(tagInput(), 'b');
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(api.updateNote).toHaveBeenCalledWith('1', expect.objectContaining({ tags: ['a', 'b'] }));
  });

  it('입력창에 남은 값이 중복이면 저장하지 않고 안내 문구를 보여 준다', async () => {
    const { tagInput, onDone } = await renderEditor([makeNote('1', ['a'])], {
      selectedNoteId: '1',
    });

    await userEvent.type(tagInput(), 'a');
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(api.updateNote).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('이미 추가된 태그입니다');
  });

  it('저장에 실패하면 칩 상태를 유지해 재시도할 수 있다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(api.updateNote).mockRejectedValueOnce(new Error('노트를 수정하지 못했습니다'));
    const { tagInput, onDone } = await renderEditor([makeNote('1', ['a'])], {
      selectedNoteId: '1',
    });

    await userEvent.type(tagInput(), 'b{Enter}');
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByText('#b')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(api.updateNote).toHaveBeenCalledTimes(2);
    expect(onDone).toHaveBeenCalled();
  });

  // ---- 이슈 3: 중복 안내 ----
  it('공백이 섞인 중복 값도 정규화 후 중복으로 거부하고 alert를 쓰지 않는다', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    const { tagInput } = await renderEditor([makeNote('1', ['React'])], { selectedNoteId: '1' });

    await userEvent.type(tagInput(), '  React {Enter}');

    expect(screen.getAllByText('#React')).toHaveLength(1);
    expect(screen.getByRole('alert')).toHaveTextContent('이미 추가된 태그입니다');
    expect(alertSpy).not.toHaveBeenCalled();
  });

  // ---- 이슈 4: 쉼표·붙여넣기 ----
  it('붙여 넣은 값의 빈 조각은 무시하고 유효한 태그만 추가한다', async () => {
    const { tagInput } = await renderEditor([], { isCreating: true });

    await userEvent.click(tagInput());
    await userEvent.paste('a,, ,b');

    expect(screen.getByText('#a')).toBeInTheDocument();
    expect(screen.getByText('#b')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /태그 삭제/ })).toHaveLength(2);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('붙여 넣은 값 중 중복만 입력창에 남기고 나머지는 추가한다', async () => {
    const { tagInput } = await renderEditor([makeNote('1', ['a'])], { selectedNoteId: '1' });

    await userEvent.click(tagInput());
    await userEvent.paste('a, b');

    expect(screen.getByText('#b')).toBeInTheDocument();
    expect(screen.getAllByText('#a')).toHaveLength(1);
    expect(tagInput()).toHaveValue('a');
    expect(screen.getByRole('alert')).toHaveTextContent('이미 추가된 태그입니다');
  });

  // ---- 이슈 6: Backspace ----
  it('입력창에 글자가 있으면 Backspace는 글자만 지우고 칩은 유지한다', async () => {
    const { tagInput } = await renderEditor([makeNote('1', ['a'])], { selectedNoteId: '1' });

    await userEvent.type(tagInput(), 'xy{Backspace}');

    expect(tagInput()).toHaveValue('x');
    expect(screen.getByText('#a')).toBeInTheDocument();
  });

  it('칩이 없을 때 Backspace를 눌러도 오류 없이 아무 변화가 없다', async () => {
    const { tagInput } = await renderEditor([], { isCreating: true });

    await userEvent.type(tagInput(), '{Backspace}');

    expect(screen.queryByRole('button', { name: /태그 삭제/ })).not.toBeInTheDocument();
    expect(tagInput()).toHaveValue('');
  });

  it('Backspace로 마지막 칩까지 지운 뒤 저장하면 tags가 빈 배열이다', async () => {
    const { tagInput } = await renderEditor([makeNote('1', ['a'])], { selectedNoteId: '1' });

    await userEvent.type(tagInput(), '{Backspace}');
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(api.updateNote).toHaveBeenCalledWith('1', expect.objectContaining({ tags: [] }));
  });

  // ---- 이슈 7: IME ----
  it('조합 중 Enter는 무시하고, 조합이 끝난 Enter만 한 번 추가한다', async () => {
    const { tagInput } = await renderEditor([], { isCreating: true });

    await userEvent.type(tagInput(), '리액트');
    fireEvent.keyDown(tagInput(), { key: 'Enter', isComposing: true });

    expect(screen.queryByRole('button', { name: /태그 삭제/ })).not.toBeInTheDocument();
    expect(tagInput()).toHaveValue('리액트');

    await userEvent.type(tagInput(), '{Enter}');

    expect(screen.getAllByText('#리액트')).toHaveLength(1);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  // ---- 이슈 8: 저장 시 잔여 값 ----
  it('입력창에 남은 값이 중복이면 저장을 막고 값은 입력창에 유지한다', async () => {
    const { tagInput } = await renderEditor([makeNote('1', ['a'])], { selectedNoteId: '1' });

    await userEvent.type(tagInput(), 'a');
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(tagInput()).toHaveValue('a');
  });

  it('입력창에 공백만 남아 있으면 무시하고 칩 목록 그대로 저장한다', async () => {
    const { tagInput } = await renderEditor([makeNote('1', ['a'])], { selectedNoteId: '1' });

    await userEvent.type(tagInput(), '   ');
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(api.updateNote).toHaveBeenCalledWith('1', expect.objectContaining({ tags: ['a'] }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  // ---- 이슈 9: 저장 중·실패 ----
  it('저장 중에는 저장 버튼이 비활성화되고 끝나면 다시 활성화된다', async () => {
    let resolveSave!: (note: Note) => void;
    vi.mocked(api.updateNote).mockReturnValue(
      new Promise<Note>((resolve) => {
        resolveSave = resolve;
      }),
    );
    await renderEditor([makeNote('1', ['a'])], { selectedNoteId: '1' });

    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(screen.getByRole('button', { name: '저장 중...' })).toBeDisabled();

    await act(async () => {
      resolveSave(makeNote('1', ['a']));
    });

    expect(screen.getByRole('button', { name: '저장' })).toBeEnabled();
  });

  it('저장에 실패하면 console.error로만 알리고 입력창 값도 유지한다', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(api.updateNote).mockRejectedValueOnce(new Error('노트를 수정하지 못했습니다'));
    const { tagInput } = await renderEditor([makeNote('1', ['a'])], { selectedNoteId: '1' });

    await userEvent.type(tagInput(), 'b');
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(errorSpy).toHaveBeenCalled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '저장' })).toBeEnabled();
  });

  // ---- 이슈 10: 노트 전환 ----
  it('노트를 전환하면 안내 문구도 지운다', async () => {
    const { tagInput, rerenderWith } = await renderEditor(
      [makeNote('1', ['a']), makeNote('2', ['x'])],
      { selectedNoteId: '1' },
    );
    await userEvent.type(tagInput(), 'a{Enter}');
    expect(screen.getByRole('alert')).toBeInTheDocument();

    rerenderWith('2');

    expect(await screen.findByText('#x')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('저장하지 않고 노트를 오가면 서버에 저장된 tags로 돌아온다', async () => {
    const { tagInput, rerenderWith } = await renderEditor(
      [makeNote('1', ['a']), makeNote('2', ['x'])],
      { selectedNoteId: '1' },
    );
    await userEvent.type(tagInput(), 'b{Enter}');
    expect(screen.getByText('#b')).toBeInTheDocument();

    rerenderWith('2');
    expect(await screen.findByText('#x')).toBeInTheDocument();
    rerenderWith('1');

    expect(await screen.findByText('#a')).toBeInTheDocument();
    expect(screen.queryByText('#b')).not.toBeInTheDocument();
  });

  it('편집 중 새 노트 작성으로 들어가면 칩 목록이 비어 있다', async () => {
    const { rerenderWith } = await renderEditor([makeNote('1', ['a', 'b'])], {
      selectedNoteId: '1',
    });
    expect(screen.getByText('#a')).toBeInTheDocument();

    rerenderWith(null, true);

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /태그 삭제/ })).not.toBeInTheDocument();
    });
  });

  it('노트를 전환하면 칩과 입력창을 선택한 노트의 tags로 초기화한다', async () => {
    const { tagInput, rerenderWith } = await renderEditor(
      [makeNote('1', ['a']), makeNote('2', ['x', 'y'])],
      { selectedNoteId: '1' },
    );
    await userEvent.type(tagInput(), 'draft');

    rerenderWith('2');

    expect(await screen.findByText('#x')).toBeInTheDocument();
    expect(screen.getByText('#y')).toBeInTheDocument();
    expect(screen.queryByText('#a')).not.toBeInTheDocument();
    expect(tagInput()).toHaveValue('');
  });
});
