import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NoteItem } from './NoteItem';
import { Note } from '../types/note';

const makeNote = (tags: string[], isFavorite = false): Note => ({
  id: '1',
  title: '제목',
  content: '내용',
  tags,
  isFavorite,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

function renderItem(tags: string[], isFavorite = false) {
  const handlers = { onSelect: vi.fn(), onDelete: vi.fn(), onToggleFavorite: vi.fn() };
  render(<NoteItem note={makeNote(tags, isFavorite)} isSelected={false} {...handlers} />);
  return handlers;
}

describe('NoteItem 태그 표시', () => {
  it('노트의 태그를 추가한 순서대로 표시한다', () => {
    renderItem(['b', 'a']);

    const tags = screen.getAllByText(/^#/).map((el) => el.textContent);
    expect(tags).toEqual(['#b', '#a']);
  });

  it('태그가 없으면 오류 없이 태그 영역 없이 표시한다', () => {
    renderItem([]);

    expect(screen.getByText('제목')).toBeInTheDocument();
    expect(screen.queryByText(/^#/)).not.toBeInTheDocument();
  });
});

describe('NoteItem 즐겨찾기 별 버튼', () => {
  it('즐겨찾기가 아니면 ☆과 "즐겨찾기 추가", aria-pressed=false로 표시한다', () => {
    renderItem([], false);

    const star = screen.getByRole('button', { name: '즐겨찾기 추가' });
    expect(star).toHaveAttribute('aria-pressed', 'false');
    expect(star).toHaveTextContent('☆');
  });

  it('즐겨찾기이면 ★과 "즐겨찾기 해제", aria-pressed=true로 표시한다', () => {
    renderItem([], true);

    const star = screen.getByRole('button', { name: '즐겨찾기 해제' });
    expect(star).toHaveAttribute('aria-pressed', 'true');
    expect(star).toHaveTextContent('★');
  });

  it('별 버튼을 누르면 onToggleFavorite(id)만 호출하고 노트 선택으로 전파하지 않는다', async () => {
    const { onToggleFavorite, onSelect } = renderItem([], false);

    await userEvent.click(screen.getByRole('button', { name: '즐겨찾기 추가' }));

    expect(onToggleFavorite).toHaveBeenCalledWith('1');
    expect(onSelect).not.toHaveBeenCalled();
  });
});
