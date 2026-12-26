import { KeyboardEvent, useRef } from 'react';

interface TagInputProps {
  id: string;
  tags: string[];
  draft: string;
  error: string | null;
  onDraftChange: (value: string) => void;
  onSubmitDraft: () => void;
  onRemoveTag: (tag: string) => void;
  onRemoveLast: () => void;
}

// 칩 입력: 상태는 부모(NoteEditor)가 갖고, 이 컴포넌트는 표시와 키 이벤트 전달만 한다.
export function TagInput({
  id,
  tags,
  draft,
  error,
  onDraftChange,
  onSubmitDraft,
  onRemoveTag,
  onRemoveLast,
}: TagInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // x 버튼을 누르면 버튼이 사라지므로 포커스가 body로 빠진다. 입력창으로 옮겨 키보드 흐름을 잇는다.
  const handleRemoveClick = (tag: string) => {
    onRemoveTag(tag);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // 한글 IME 조합 중에는 Enter/Backspace를 처리하지 않는다
    if (e.nativeEvent.isComposing) return;

    if (e.key === 'Enter') {
      e.preventDefault();
      onSubmitDraft();
    } else if (e.key === 'Backspace' && draft === '') {
      onRemoveLast();
    }
  };

  return (
    <div>
      <div className="ghost-border focus-within:border-tertiary bg-surface-container-lowest rounded-md px-3 py-2 flex flex-wrap items-center gap-1">
        {tags.map((tag) => (
          <span key={tag} className="tag-chip">
            #{tag}
            <button
              type="button"
              onClick={() => handleRemoveClick(tag)}
              aria-label={`${tag} 태그 삭제`}
              className="hover:text-on-surface focus-visible:text-on-surface transition-colors cursor-pointer"
            >
              ×
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          type="text"
          aria-label="태그 입력"
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? 'Enter 또는 쉼표로 추가' : ''}
          className="flex-1 min-w-24 text-sm text-on-surface bg-transparent border-none outline-none placeholder:text-on-surface-variant/50"
        />
      </div>
      {error && (
        <p role="alert" className="text-xs text-destructive mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
