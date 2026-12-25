import { useState, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { useNotesStore } from '../context/NotesStoreContext';

interface NoteEditorProps {
  selectedNoteId: string | null;
  isCreating: boolean;
  onDone: () => void;
}

// 쉼표로 구분한 입력을 태그 배열로 변환 (공백 제거, 빈 값/중복 제거)
function parseTags(input: string): string[] {
  const tags = input
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
  return [...new Set(tags)];
}

export const NoteEditor = observer(function NoteEditor({
  selectedNoteId,
  isCreating,
  onDone,
}: NoteEditorProps) {
  const { notes, createNote, updateNote } = useNotesStore();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [saving, setSaving] = useState(false);

  const selectedNote = notes.find((n) => n.id === selectedNoteId);

  // 선택된 노트가 바뀔 때 폼 동기화
  useEffect(() => {
    if (selectedNote) {
      setTitle(selectedNote.title);
      setContent(selectedNote.content);
      setTagsInput(selectedNote.tags.join(', '));
    } else if (isCreating) {
      setTitle('');
      setContent('');
      setTagsInput('');
    }
  }, [selectedNoteId, isCreating]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async () => {
    if (!title.trim()) {
      console.error('제목을 입력해주세요');
      return;
    }

    setSaving(true);
    try {
      const tags = parseTags(tagsInput);
      if (isCreating) {
        await createNote({ title, content, tags });
      } else if (selectedNoteId) {
        await updateNote(selectedNoteId, { title, content, tags });
      }
      onDone();
    } catch (e) {
      console.error('저장에 실패했습니다', e);
    } finally {
      setSaving(false);
    }
  };

  // 아무것도 선택 안 된 상태
  if (!isCreating && !selectedNoteId) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-3">
          <p className="text-5xl">📝</p>
          <p className="text-on-surface-variant text-sm">노트를 선택하거나 새 노트를 만드세요</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-container-lowest rounded-3xl px-8 sm:px-12 py-8 max-w-2xl">
      {/* 섹션 라벨 */}
      <p className="section-label mb-6">{isCreating ? '새 노트' : '노트 편집'}</p>

      {/* 제목 입력 */}
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="제목"
        className="w-full text-headline-md font-bold text-on-surface bg-transparent border-none outline-none placeholder:text-on-surface-variant/50 mb-rhythm"
      />

      {/* 내용 입력 */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="내용을 입력하세요..."
        rows={14}
        className="w-full text-base text-on-surface-variant bg-transparent border-none outline-none resize-none placeholder:text-on-surface-variant/50 leading-relaxed"
      />

      {/* 태그 입력: 라벨(label-md)을 입력 위에 둔다 */}
      <label htmlFor="note-tags" className="section-label block mt-rhythm mb-1">
        태그
      </label>
      <input
        id="note-tags"
        type="text"
        value={tagsInput}
        onChange={(e) => setTagsInput(e.target.value)}
        placeholder="쉼표로 구분"
        className="ghost-border w-full text-sm text-on-surface bg-surface-container-lowest rounded-md px-3 py-2 outline-none placeholder:text-on-surface-variant/50"
      />

      {/* 버튼 영역: 구분선 대신 여백 */}
      <div className="flex gap-3 mt-section">
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary px-5 py-2 rounded-md text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 cursor-pointer"
        >
          {saving ? '저장 중...' : '저장'}
        </button>
        <button
          onClick={onDone}
          className="px-5 py-2 rounded-md text-sm font-semibold text-on-surface bg-surface-container-high hover:bg-surface-container-highest transition-colors cursor-pointer"
        >
          취소
        </button>
      </div>
    </div>
  );
});
