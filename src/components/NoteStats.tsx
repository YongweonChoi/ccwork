import { observer } from 'mobx-react-lite';
import { useNotesStore } from '../context/NotesStoreContext';

// 전체 노트/태그 개수 요약 (필터와 무관하게 스토어 기준)
export const NoteStats = observer(function NoteStats() {
  const { notes, allTags } = useNotesStore();

  return (
    <p className="text-2xs text-on-surface-variant text-center pt-2">
      전체 {notes.length}개 · 태그 {allTags.length}개
    </p>
  );
});
