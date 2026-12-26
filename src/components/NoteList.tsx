import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { useNotesStore } from '../context/NotesStoreContext';
import { NoteItem } from './NoteItem';
import { NoteStats } from './NoteStats';

interface NoteListProps {
  selectedNoteId: string | null;
  onSelect: (id: string) => void;
  onDeleted: (id: string) => void;
}

export const NoteList = observer(function NoteList({
  selectedNoteId,
  onSelect,
  onDeleted,
}: NoteListProps) {
  const { notes, loading, error, allTags, deleteNote, updateNote } = useNotesStore();
  const [filterTags, setFilterTags] = useState<string[]>([]);
  // 즐겨찾기 요청이 진행 중인 노트 id (해당 노트의 별 버튼만 비활성화)
  const [pendingFavoriteIds, setPendingFavoriteIds] = useState<string[]>([]);

  // 필터 중이던 태그가 수정/삭제로 사라지면 해당 태그는 해제한 것으로 취급
  const activeTags = filterTags.filter((tag) => allTags.includes(tag));
  // 선택한 태그를 모두 가진 노트만 표시 (AND 조건)
  const filteredNotes =
    activeTags.length === 0
      ? notes
      : notes.filter((note) => activeTags.every((tag) => note.tags.includes(tag)));

  const handleToggleTag = (tag: string) => {
    setFilterTags(
      activeTags.includes(tag) ? activeTags.filter((t) => t !== tag) : [...activeTags, tag],
    );
  };

  const handleClearTags = () => {
    setFilterTags([]);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNote(id);
      onDeleted(id);
    } catch (e) {
      console.error('삭제에 실패했습니다', e);
    }
  };

  // 즐겨찾기 토글: 서버 응답 후 반영하며 실패하면 상태를 바꾸지 않는다
  const handleToggleFavorite = async (id: string) => {
    const note = notes.find((n) => n.id === id);
    // 요청 중인 노트는 다시 요청하지 않는다
    if (!note || pendingFavoriteIds.includes(id)) return;
    setPendingFavoriteIds((ids) => [...ids, id]);
    try {
      await updateNote(id, { isFavorite: !note.isFavorite });
    } catch (e) {
      console.error('즐겨찾기 변경에 실패했습니다', e);
    } finally {
      setPendingFavoriteIds((ids) => ids.filter((pendingId) => pendingId !== id));
    }
  };

  if (loading) {
    return <p className="text-sm text-on-surface-variant text-center py-8">로딩 중...</p>;
  }

  if (error) {
    return <p className="text-sm text-destructive text-center py-8">오류: {error}</p>;
  }

  if (notes.length === 0) {
    return <p className="text-sm text-on-surface-variant text-center py-8">노트가 없습니다</p>;
  }

  return (
    <>
      <div className="flex items-center justify-between px-1 pb-1">
        <p className="section-label">노트 {filteredNotes.length}개</p>
        {activeTags.length > 0 && (
          <button
            onClick={handleClearTags}
            className="text-2xs text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
          >
            필터 초기화
          </button>
        )}
      </div>
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-1 px-1 pb-1">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => handleToggleTag(tag)}
              className={`text-2xs px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                activeTags.includes(tag)
                  ? 'bg-tertiary text-on-tertiary'
                  : 'bg-surface-container-highest text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}
      {filteredNotes.length === 0 && (
        <p className="text-sm text-on-surface-variant text-center py-8">
          선택한 태그를 모두 가진 노트가 없습니다
        </p>
      )}
      {filteredNotes.map((note) => (
        <NoteItem
          key={note.id}
          note={note}
          isSelected={note.id === selectedNoteId}
          isPending={pendingFavoriteIds.includes(note.id)}
          onSelect={onSelect}
          onDelete={handleDelete}
          onToggleFavorite={handleToggleFavorite}
        />
      ))}
      <NoteStats />
    </>
  );
});
