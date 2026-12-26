import { useState, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { useNotesStore } from '../context/NotesStoreContext';
import { TagInput } from './TagInput';
import { addTags } from '../utils/tags';

interface NoteEditorProps {
  selectedNoteId: string | null;
  isCreating: boolean;
  onDone: () => void;
}

export const NoteEditor = observer(function NoteEditor({
  selectedNoteId,
  isCreating,
  onDone,
}: NoteEditorProps) {
  const { notes, createNote, updateNote } = useNotesStore();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState('');
  const [tagError, setTagError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedNote = notes.find((n) => n.id === selectedNoteId);

  // 선택된 노트가 바뀔 때 폼 동기화
  useEffect(() => {
    if (selectedNote) {
      setTitle(selectedNote.title);
      setContent(selectedNote.content);
      setTags(selectedNote.tags);
    } else if (isCreating) {
      setTitle('');
      setContent('');
      setTags([]);
    }
    setTagDraft('');
    setTagError(null);
  }, [selectedNoteId, isCreating]); // eslint-disable-line react-hooks/exhaustive-deps

  // 입력값을 태그로 확정한다. 거부된 값은 입력창에 남겨 고칠 수 있게 한다.
  const commitTagDraft = (raw: string) => {
    const result = addTags(tags, raw);
    setTags(result.tags);
    setTagDraft(result.rejected.join(', '));
    setTagError(result.error);
  };

  const handleTagDraftChange = (value: string) => {
    setTagError(null);
    // 쉼표를 입력하거나 쉼표가 든 값을 붙여 넣으면 바로 태그로 나눈다
    if (value.includes(',')) {
      commitTagDraft(value);
    } else {
      setTagDraft(value);
    }
  };

  const handleSubmitTagDraft = () => {
    // 빈 값/공백만 입력하면 아무 일도 하지 않는다
    if (tagDraft.trim() === '') return;
    commitTagDraft(tagDraft);
  };

  const handleRemoveTag = (tag: string) => {
    setTagError(null);
    setTags(tags.filter((t) => t !== tag));
  };

  const handleRemoveLastTag = () => {
    setTagError(null);
    setTags(tags.slice(0, -1));
  };

  const handleSave = async () => {
    if (!title.trim()) {
      console.error('제목을 입력해주세요');
      return;
    }

    // 입력창에 남은 값도 태그로 확정한다. 규칙에 걸리면 저장하지 않고 안내만 표시한다.
    let savedTags = tags;
    if (tagDraft.trim() !== '') {
      const result = addTags(tags, tagDraft);
      if (result.error) {
        setTags(result.tags);
        setTagDraft(result.rejected.join(', '));
        setTagError(result.error);
        return;
      }
      savedTags = result.tags;
    }

    setSaving(true);
    try {
      if (isCreating) {
        await createNote({ title, content, tags: savedTags, isFavorite: false });
      } else if (selectedNoteId) {
        await updateNote(selectedNoteId, { title, content, tags: savedTags });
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
        aria-label="제목"
        placeholder="제목"
        className="w-full text-headline-md font-bold text-on-surface bg-transparent border-none outline-none placeholder:text-on-surface-variant/50 mb-rhythm"
      />

      {/* 내용 입력 */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        aria-label="내용"
        placeholder="내용을 입력하세요..."
        rows={14}
        className="w-full text-base text-on-surface-variant bg-transparent border-none outline-none resize-none placeholder:text-on-surface-variant/50 leading-relaxed"
      />

      {/* 태그 입력: 라벨(label-md)을 입력 위에 둔다 */}
      <label htmlFor="note-tags" className="section-label block mt-rhythm mb-1">
        태그
      </label>
      <TagInput
        id="note-tags"
        tags={tags}
        draft={tagDraft}
        error={tagError}
        onDraftChange={handleTagDraftChange}
        onSubmitDraft={handleSubmitTagDraft}
        onRemoveTag={handleRemoveTag}
        onRemoveLast={handleRemoveLastTag}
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
