import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TagInput } from './TagInput';

function setup(props: Partial<React.ComponentProps<typeof TagInput>> = {}) {
  const handlers = {
    onDraftChange: vi.fn(),
    onSubmitDraft: vi.fn(),
    onRemoveTag: vi.fn(),
    onRemoveLast: vi.fn(),
  };
  render(<TagInput id="note-tags" tags={[]} draft="" error={null} {...handlers} {...props} />);
  return { ...handlers, input: screen.getByRole('textbox', { name: '태그 입력' }) };
}

describe('TagInput', () => {
  it('태그를 칩으로 표시하고 입력창에 maxLength를 두지 않는다', () => {
    const { input } = setup({ tags: ['react', 'ts'] });

    expect(screen.getByText('#react')).toBeInTheDocument();
    expect(screen.getByText('#ts')).toBeInTheDocument();
    // 길이 검증과 안내는 addTags가 맡는다 (붙여넣기가 잘리지 않게 한다)
    expect(input).not.toHaveAttribute('maxLength');
  });

  it('x 버튼에 접근성 라벨이 있고 누르면 해당 태그 삭제를 알린다', async () => {
    const { onRemoveTag } = setup({ tags: ['react', 'ts'] });

    await userEvent.click(screen.getByRole('button', { name: 'ts 태그 삭제' }));

    expect(onRemoveTag).toHaveBeenCalledWith('ts');
  });

  it('x 버튼으로 삭제하면 포커스가 입력창으로 이동한다', async () => {
    const { input } = setup({ tags: ['react', 'ts'] });
    const removeButton = screen.getByRole('button', { name: 'ts 태그 삭제' });

    removeButton.focus();
    await userEvent.keyboard('{Enter}');

    expect(input).toHaveFocus();
  });

  it('입력하면 onDraftChange로 알린다', async () => {
    const { input, onDraftChange } = setup();

    await userEvent.type(input, 'a');

    expect(onDraftChange).toHaveBeenCalledWith('a');
  });

  it('Enter를 누르면 추가를 요청한다', async () => {
    const { input, onSubmitDraft } = setup({ draft: 'react' });

    await userEvent.type(input, '{Enter}');

    expect(onSubmitDraft).toHaveBeenCalledTimes(1);
  });

  it('IME 조합 중 Enter는 추가로 처리하지 않는다', () => {
    const { input, onSubmitDraft } = setup({ draft: '리액' });

    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });

    expect(onSubmitDraft).not.toHaveBeenCalled();
  });

  it('입력창이 비었을 때 Backspace를 누르면 마지막 칩 삭제를 요청한다', async () => {
    const { input, onRemoveLast } = setup({ tags: ['a'], draft: '' });

    await userEvent.type(input, '{Backspace}');

    expect(onRemoveLast).toHaveBeenCalledTimes(1);
  });

  it('입력창에 값이 있으면 Backspace가 칩을 삭제하지 않는다', async () => {
    const { input, onRemoveLast } = setup({ tags: ['a'], draft: 'ab' });

    await userEvent.type(input, '{Backspace}');

    expect(onRemoveLast).not.toHaveBeenCalled();
  });

  it('IME 조합 중 Backspace는 칩을 삭제하지 않는다', () => {
    const { input, onRemoveLast } = setup({ tags: ['a'], draft: '' });

    fireEvent.keyDown(input, { key: 'Backspace', isComposing: true });

    expect(onRemoveLast).not.toHaveBeenCalled();
  });

  it('error가 있으면 입력창 아래에 안내 문구를 표시한다', () => {
    setup({ error: '이미 추가된 태그입니다' });

    expect(screen.getByText('이미 추가된 태그입니다')).toBeInTheDocument();
  });

  it('error가 없으면 안내 문구 영역을 그리지 않는다', () => {
    setup();

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
