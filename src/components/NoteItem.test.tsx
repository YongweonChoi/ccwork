import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NoteItem } from './NoteItem';
import { Note } from '../types/note';

const makeNote = (tags: string[]): Note => ({
  id: '1',
  title: '제목',
  content: '내용',
  tags,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

function renderItem(tags: string[]) {
  render(
    <NoteItem note={makeNote(tags)} isSelected={false} onSelect={vi.fn()} onDelete={vi.fn()} />,
  );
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
