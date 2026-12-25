# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 목적

React 19 + TypeScript + Vite 기반 **노트 앱 실습(강의)용 프로젝트**. 노트 CRUD와 태그(입력/표시/다중 필터)가 구현된 작은 코드베이스이며, 강의에서 기능을 단계적으로 추가하는 용도다. 백엔드는 별도 서버 없이 **json-server**(`db.json`)가 REST API 역할을 한다.

## 명령어

```bash
npm install            # 의존성 설치
npm run dev            # Vite(5173) + json-server(3001) 동시 실행 (concurrently)
npm run server         # json-server만 실행 (db.json --watch)
npm run build          # tsc 타입체크 후 vite build
npm run lint           # eslint . --fix (자동 수정 포함)
npm run format         # prettier --write .
npm test               # vitest run (1회 실행)
npx vitest run src/components/NoteItem.test.tsx   # 단일 테스트 파일
npx vitest run -t "테스트 이름"                    # 이름으로 필터
```

- 앱: http://localhost:5173 / API: http://localhost:3001/notes
- `npm run dev`는 `db.json`을 직접 수정한다(`--watch`). 개발/수동 테스트 중 생성·수정·삭제하면 git diff에 잡히므로 커밋 전에 확인하고, 테스트용 변경은 `git checkout -- db.json`으로 되돌린다.
- 현재 테스트 파일은 없다(`src/test-setup.ts`에 `@testing-library/jest-dom` 설정만 존재). 테스트 설정은 `vite.config.ts`의 `test` 블록(jsdom, globals: true).

## 디렉토리 구조

```
src/
├── main.tsx / App.tsx           # 진입점 / NotesProvider 구성 + UI 선택 상태
├── index.css                    # Tailwind, @theme 토큰, @utility(section-label)
├── types/note.ts                # Note, NoteInput
├── api/notes.ts                 # REST 호출(fetch) + normalizeNote
├── context/NotesContext.tsx     # NotesProvider, useNotes
└── components/                  # Layout, NoteList, NoteItem, NoteEditor
```

- 루트 설정: `db.json`, `vite.config.ts`(vitest 포함), `eslint.config.js`, `.prettierrc`, `tsconfig*.json`.
- `docs/architecture/index.html`: Mermaid 아키텍처 시각화(의존성·컴포넌트 트리·상태 흐름·시퀀스). 브라우저로 열어 확인하며(CDN 사용, 인터넷 필요), 구조가 바뀌면 `/mermaid-diagram` 스킬(`.claude/skills/mermaid-diagram`)로 갱신한다.
- 위치 규칙: 타입은 `types/`, HTTP 호출은 `api/`, 전역 상태는 `context/`, UI는 `components/`. 테스트는 대상 파일 옆(`NoteItem.test.tsx`). `hooks/`, `utils/` 등은 필요할 때만 만든다.

## 아키텍처

단방향 데이터 흐름: `types/note.ts` ← `api/notes.ts` ← `context/NotesContext.tsx` ← `components/*`

```
App                       [useState] selectedNoteId, isCreating
└─ NotesProvider          [Context]  notes, loading, error, createNote/updateNote/deleteNote
   └─ Layout              (onNewNote, sidebar/main 슬롯)
      ├─ NoteList         [useState] filterTags       ← useNotes()
      │   └─ NoteItem × N (표시 + onSelect/onDelete 콜백 호출)
      └─ NoteEditor       [useState] title, content, tagsInput, saving  ← useNotes()
```

- **`api/notes.ts`**: `API_URL`은 `http://localhost:3001` 하드코딩. `createdAt`/`updatedAt`은 **서버가 아니라 이 레이어에서 생성**한다. 수정은 `PATCH`. 모든 응답은 `normalizeNote`로 `tags ?? []` 보정.
- **`NotesContext`**: 갱신은 **서버 응답 후 로컬 state 반영**(낙관적 업데이트 아님). 액션은 에러를 catch하지 않고 호출자에게 전파한다. 마운트 시 `fetchNotes()` 1회 호출, 초기 로딩 에러만 `error` state에 저장.
- **`App`**: 편집 모드는 `isCreating`(신규) vs `selectedNoteId`(수정) 조합으로 결정되고, 둘 다 없으면 빈 상태 화면.
- **흐름**: 선택은 `NoteList` → `onSelect` → `App.selectedNoteId` → `NoteEditor`가 `notes`에서 조회. 삭제는 `deleteNote` 성공 후 `onDeleted(id)`로 `App`이 선택 중이면 해제. 저장은 `createNote/updateNote` 후 `onDone`으로 `isCreating` 해제.

## 구현 규칙

### 코드 구조

- 함수 선언 + named export(`App`만 default). Props는 컴포넌트 위에 `interface XxxProps`로 정의(Provider의 `children`도 인라인 타입 금지).
- 상태 위치: 서버 데이터는 `NotesContext`, 선택/생성 모드는 `App`, 폼 입력/`saving`/목록 필터는 해당 컴포넌트 로컬 `useState`. 외부 상태 라이브러리, `clsx` 같은 클래스 유틸 라이브러리를 추가하지 않는다.
- 컴포넌트는 `useNotes()`로만 Context에 접근한다. 모든 HTTP 호출은 `api/` 함수로만 하고 컴포넌트/Context에서 `fetch`를 직접 쓰지 않는다.
- 비동기는 `async/await` + try/catch로 통일한다(`.then` 체인 금지). `catch (e)`의 `e`는 `unknown`이므로 `instanceof Error`로 좁힌다.
- 입력 타입은 `NoteInput`(`Note`에서 id/타임스탬프 제외), 수정은 `Partial<NoteInput>`. Context 액션도 같은 객체 시그니처(`createNote(note)`, `updateNote(id, updates)`).

### 에러 처리 / 사용자 피드백

- 검증/저장/삭제 실패는 호출 컴포넌트가 try/catch + `console.error`로만 처리한다(`alert()` 금지, 화면에는 노출되지 않음). 저장 중에는 `saving`으로 버튼을 비활성화한다.
- API 에러 메시지는 `error` state로 화면에 노출될 수 있으므로 **한국어**로 쓴다(`노트를 생성하지 못했습니다`).

### 네이밍

- 컴포넌트 내부 핸들러는 `handleXxx`, props 콜백은 `onXxx`(`onXxx={handleXxx}`로 연결). boolean은 `isXxx`.
- 생성/수정/삭제는 API와 Context 모두 `create/update/delete` + `Note`로 통일한다(`add/edit/remove` 금지). 조회만 `fetchNotes`.
- 파일명: 컴포넌트/Context는 PascalCase, 타입 파일은 엔티티 **단수**(`types/note.ts`), API·Context는 리소스 **복수**(`api/notes.ts`, `NotesContext.tsx`). 타입명은 `XxxProps`, `XxxContextType`.

### 태그

- `Note.tags: string[]`. 태그 도입 전 노트는 `db.json`에 필드가 없으므로 **API 레이어에서 기본값을 보정**한다(새 필드도 동일). `db.json` 데이터를 일괄 수정하지 않는다.
- 입력은 쉼표 구분 텍스트를 `parseTags`(trim, 빈 값/중복 제거)로 배열화한다.
- 필터(`NoteList`)는 여러 태그를 동시에 선택하고 **모두 가진 노트만** 보여준다(AND). 같은 태그 재클릭/"필터 초기화"로 해제하며, 수정·삭제로 사라진 태그는 `activeTags`에서 자동 제외된다. 결과가 0개면 안내 문구를 표시한다.

### NoteEditor 폼 동기화

선택 노트가 바뀔 때 `useEffect`로 `title/content/tagsInput`을 채운다. 의존성 배열에서 `selectedNote`를 빼고 `eslint-disable-line react-hooks/exhaustive-deps`로 억제했으므로, 수정 시 의도(노트 전환 시에만 리셋)를 깨지 않는다.

### UI / 스타일

- UI 문구는 한국어, 날짜는 `toLocaleDateString('ko-KR')`. `Note.id`는 `string`(json-server가 랜덤 문자열 부여, 숫자로 가정 금지).
- Tailwind CSS v4(`tailwind.config` 없음). 색상·그림자(`shadow-header/panel/item-hover/item-selected`)·폰트(`font-display`)·글자 크기(`text-2xs`)는 `src/index.css`의 `@theme` 토큰만 사용하고, `bg-card`, `text-muted-foreground` 같은 시맨틱 유틸리티를 쓴다. `shadow-[...rgba]`, `text-[10px]`, 인라인 `style` 같은 임의값은 금지이며, 값이 없으면 `@theme`에 토큰을 먼저 추가한다. 반복되는 클래스 묶음은 `@utility`로 정의한다(`section-label`).
- 반응형은 모바일 우선(`sm:/md:`로 확장). `Layout`은 `h-screen flex flex-col` + `flex-1 min-h-0` 구조로, 모바일에서는 사이드바가 위·메인이 아래로 쌓이고 `md` 이상에서 가로 배치된다(`calc(100vh - Npx)` 같은 매직넘버 금지).

## 도구 설정

- `tsc`가 `strict`, `noUnusedLocals`, `noUnusedParameters`로 동작하며 `npm run build`가 먼저 실행하므로, 미사용 변수가 있으면 빌드가 실패한다. 포맷은 `.prettierrc`(작은따옴표, 세미콜론, `printWidth: 100`)를 따른다.
- ESLint의 `react-refresh/only-export-components` 경고는 `NotesContext.tsx`(Provider와 훅 동시 export)의 현행 구조로 인한 것이며 의도된 상태다.
- Windows 11 + PowerShell 환경이다. 경로/명령은 PowerShell 기준으로 안내한다.
