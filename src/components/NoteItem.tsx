import { Note } from '../types/note';

interface NoteItemProps {
  note: Note;
  isSelected: boolean;
  // 즐겨찾기 요청이 진행 중이면 별 버튼을 비활성화한다 (연타 방지)
  isPending: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function NoteItem({
  note,
  isSelected,
  isPending,
  onSelect,
  onDelete,
  onToggleFavorite,
}: NoteItemProps) {
  return (
    <div
      onClick={() => onSelect(note.id)}
      className={`rounded-2xl p-4 cursor-pointer transition-colors ${
        isSelected ? 'bg-surface-container-highest' : 'hover:bg-surface'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-sm text-on-surface line-clamp-1 flex-1">
          {note.title || '(제목 없음)'}
        </h3>
        <div className="flex items-center gap-2 shrink-0">
          {/* 별 버튼: 선택(onSelect)으로 전파하지 않고 상태는 부모가 반영한다 */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(note.id);
            }}
            aria-label={note.isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
            aria-pressed={note.isFavorite}
            disabled={isPending}
            className={`text-sm transition-colors cursor-pointer disabled:opacity-40 ${
              note.isFavorite ? 'text-tertiary' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {note.isFavorite ? '★' : '☆'}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(note.id);
            }}
            className="text-on-surface-variant hover:text-destructive text-xs transition-colors cursor-pointer"
          >
            삭제
          </button>
        </div>
      </div>
      <p className="text-xs text-on-surface-variant mt-1.5 line-clamp-2 leading-relaxed">
        {note.content || '(내용 없음)'}
      </p>
      {note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {note.tags.map((tag) => (
            <span
              key={tag}
              className={`text-on-surface-variant text-2xs px-2 py-0.5 rounded-full ${
                isSelected ? 'bg-surface-container-lowest' : 'bg-surface-container-highest'
              }`}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
      <p className="text-2xs text-on-surface-variant/70 mt-2">
        {new Date(note.updatedAt).toLocaleDateString('ko-KR')}
      </p>
    </div>
  );
}
