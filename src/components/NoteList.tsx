import { useState } from 'react';
import { useNotes } from '../context/NotesContext';
import { NoteItem } from './NoteItem';

interface NoteListProps {
  selectedNoteId: string | null;
  onSelect: (id: string) => void;
  onDeleted: (id: string) => void;
}

export function NoteList({ selectedNoteId, onSelect, onDeleted }: NoteListProps) {
  const { notes, loading, error, deleteNote } = useNotes();
  const [filterTag, setFilterTag] = useState<string | null>(null);

  // 전체 노트의 태그 목록 (중복 제거, 가나다순)
  const allTags = [...new Set(notes.flatMap((note) => note.tags))].sort();
  // 필터 중이던 태그가 수정/삭제로 사라지면 필터를 해제한 것으로 취급
  const activeTag = filterTag !== null && allTags.includes(filterTag) ? filterTag : null;
  const filteredNotes =
    activeTag === null ? notes : notes.filter((note) => note.tags.includes(activeTag));

  const handleToggleTag = (tag: string) => {
    setFilterTag(tag === activeTag ? null : tag);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNote(id);
      onDeleted(id);
    } catch (e) {
      console.error('삭제에 실패했습니다', e);
    }
  };

  if (loading) {
    return (
      <p className="text-sm text-muted-foreground text-center py-8">로딩 중...</p>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-destructive text-center py-8">오류: {error}</p>
    );
  }

  if (notes.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-8">노트가 없습니다</p>
    );
  }

  return (
    <>
      <p className="section-label px-1 pb-1">
        노트 {filteredNotes.length}개
      </p>
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-1 px-1 pb-1">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => handleToggleTag(tag)}
              className={`text-2xs px-2 py-0.5 rounded-full border transition-colors cursor-pointer ${
                tag === activeTag
                  ? 'bg-foreground text-card border-foreground'
                  : 'bg-card text-muted-foreground border-border hover:border-foreground'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}
      {filteredNotes.map((note) => (
        <NoteItem
          key={note.id}
          note={note}
          isSelected={note.id === selectedNoteId}
          onSelect={onSelect}
          onDelete={handleDelete}
        />
      ))}
    </>
  );
}
