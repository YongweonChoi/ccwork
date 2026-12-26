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
- 현재 테스트는 `src/stores/NotesStore.test.ts`(스토어 단위 테스트)뿐이다(`src/test-setup.ts`에 `@testing-library/jest-dom` 설정). 테스트 설정은 `vite.config.ts`의 `test` 블록(jsdom, globals: true).

## 커밋 규칙 (요약)

commitlint가 `commit-msg` hook에서 강제한다(상세는 하단 "Git hook (husky)").

- 형식: `type: 한국어 제목` — type은 `feat|fix|refactor|test|docs|chore|style`만 허용.
- 제목: 50자 이하, 끝에 마침표 금지, 소문자 규칙(`subject-case: lower-case`) 적용.
- 본문은 **선택**이다. 쓰면 제목 아래 빈 줄을 두고, 본문 한 줄은 100자 이하(`@commitlint/config-conventional` 기본 규칙)로 쓴다.
- 커밋: `git commit -m "feat: 제목"` 또는 본문이 있으면 `git commit -m "feat: 제목" -m "본문"`(본문은 두 번째 `-m`). 커밋은 요청이 있을 때만 하고, 무관한 변경은 섞지 않는다.
- hook 우회(`--no-verify`) 금지.

## 디렉토리 구조

```
src/
├── main.tsx / App.tsx           # 진입점 / NotesStore 생성·Provider 구성 + UI 선택 상태
├── index.css                    # Tailwind, @theme 토큰, @utility(section-label)
├── types/note.ts                # Note, NoteInput
├── api/notes.ts                 # REST 호출(fetch) + normalizeNote
├── stores/NotesStore.ts         # MobX 스토어(notes, loading, error, CRUD)
├── context/NotesStoreContext.tsx # NotesStoreProvider, useNotesStore
└── components/                  # Layout, NoteList, NoteItem, NoteEditor
```

- 루트 설정: `db.json`, `vite.config.ts`(vitest 포함), `eslint.config.js`, `.prettierrc`, `tsconfig*.json`.
- `docs/architecture/index.html`: Mermaid 아키텍처 시각화(의존성·컴포넌트 트리·상태 흐름·시퀀스). 브라우저로 열어 확인하며(CDN 사용, 인터넷 필요), 구조가 바뀌면 `/mermaid-diagram` 스킬(`.claude/skills/mermaid-diagram`)로 갱신한다.
- `docs/design-system/`: Stitch 디자인 시스템("The Digital Atelier") 문서(`foundations/`, `components/`, `rules/`, Tailwind 매핑, 미정의 값). 스타일 작업의 기준이다.
- 위치 규칙: 타입은 `types/`, HTTP 호출은 `api/`, 전역 상태는 `context/`, UI는 `components/`. 테스트는 대상 파일 옆(`NoteItem.test.tsx`). `hooks/`, `utils/` 등은 필요할 때만 만든다.

## 아키텍처

단방향 데이터 흐름: `types/note.ts` ← `api/notes.ts` ← `stores/NotesStore.ts` ← `context/NotesStoreContext.tsx` ← `components/*`

```
App                       [useState] selectedNoteId, isCreating
└─ NotesStoreProvider     [Context→MobX] NotesStore: notes, loading, error, allTags, createNote/updateNote/deleteNote
   └─ Layout              (onNewNote, sidebar/main 슬롯)
      ├─ NoteList         [useState] filterTags       ← useNotesStore() (observer)
      │   └─ NoteItem × N (표시 + onSelect/onDelete 콜백 호출)
      └─ NoteEditor       [useState] title, content, tagsInput, saving  ← useNotesStore() (observer)
```

- **`api/notes.ts`**: `API_URL`은 `http://localhost:3001` 하드코딩. `createdAt`/`updatedAt`은 **서버가 아니라 이 레이어에서 생성**한다. 수정은 `PATCH`. 모든 응답은 `normalizeNote`로 `tags ?? []` 보정.
- **`NotesStore`**: 갱신은 **서버 응답 후 `runInAction`으로 반영**(낙관적 업데이트 아님). 액션은 에러를 catch하지 않고 호출자에게 전파한다. `NotesStoreProvider`가 마운트 시 `fetchNotes()`를 1회 호출하고, 초기 로딩 에러만 `error`에 저장한다.
- **`App`**: 편집 모드는 `isCreating`(신규) vs `selectedNoteId`(수정) 조합으로 결정되고, 둘 다 없으면 빈 상태 화면.
- **흐름**: 선택은 `NoteList` → `onSelect` → `App.selectedNoteId` → `NoteEditor`가 `notes`에서 조회. 삭제는 `deleteNote` 성공 후 `onDeleted(id)`로 `App`이 선택 중이면 해제. 저장은 `createNote/updateNote` 후 `onDone`으로 `isCreating` 해제.

## 구현 규칙

### 코드 구조

- 함수 선언 + named export(`App`만 default). Props는 컴포넌트 위에 `interface XxxProps`로 정의(Provider의 `children`도 인라인 타입 금지).
- 상태 위치: 서버 데이터는 `NotesStore`(MobX), 선택/생성 모드는 `App`, 폼 입력/`saving`/목록 필터는 해당 컴포넌트 로컬 `useState`. 상태 관리 라이브러리는 아래 "상태 관리 (MobX)"의 MobX만 허용하며, 그 외 상태 라이브러리와 `clsx` 같은 클래스 유틸 라이브러리는 추가하지 않는다.
- 컴포넌트는 `useNotesStore()`로만 스토어에 접근한다. 모든 HTTP 호출은 `api/` 함수로만 하고 컴포넌트/Context에서 `fetch`를 직접 쓰지 않는다.
- 비동기는 `async/await` + try/catch로 통일한다(`.then` 체인 금지). `catch (e)`의 `e`는 `unknown`이므로 `instanceof Error`로 좁힌다.
- 입력 타입은 `NoteInput`(`Note`에서 id/타임스탬프 제외), 수정은 `Partial<NoteInput>`. Context 액션도 같은 객체 시그니처(`createNote(note)`, `updateNote(id, updates)`).

### 상태 관리 (MobX)

서버 데이터(전역 상태)는 MobX 스토어로 관리한다. `NotesContext`는 `NotesStore` + `NotesStoreProvider`로 전환되었고, 이후 전역 상태 변경은 이 규칙을 따른다.

- **패키지**: `mobx`(현재 최신 7.x)와 `mobx-react-lite`(현재 최신 5.x, peer: `mobx ^7`, `react ^18 || ^19`). 설치 시 버전을 임의로 고정하지 말고 `npm view mobx version`으로 최신을 확인한다. 클래스 컴포넌트가 없으므로 `mobx-react`는 쓰지 않는다. API가 불확실하면 추측하지 말고 공식 문서를 확인한다.
- **스토어 위치**: `src/stores/NotesStore.ts`(리소스 **복수** + `Store` 접미사, 클래스는 `NotesStore`). HTTP 호출은 기존처럼 `api/` 함수로만 하고 스토어에서 `fetch`를 직접 쓰지 않는다.
- **스토어 작성**: 클래스 + `makeAutoObservable(this, {}, { autoBind: true })`를 생성자에서 호출한다(구조 분해한 액션도 `this`가 유지되도록 `autoBind` 사용). 데코레이터(`@observable` 등)는 쓰지 않는다. 필드는 observable, 메서드는 action, getter는 computed로 자동 추론되므로 `allTags` 같은 파생값은 getter로 둔다.
- **비동기 액션**: `await` 이후의 상태 변경은 액션 컨텍스트 밖이므로 반드시 `runInAction(() => { ... })`로 감싼다. 기존 규칙대로 갱신은 **서버 응답 후 반영**(낙관적 업데이트 아님)하고, `create/update/delete` 액션은 에러를 catch하지 않고 호출자에게 전파한다(초기 로딩 에러만 `error`에 저장).
- **컴포넌트**: 스토어를 읽는 컴포넌트는 `mobx-react-lite`의 `observer`로 감싼다(`export const NoteList = observer(function NoteList(...) {...})`, named export 유지). observable을 구조 분해해 값만 꺼내 prop으로 내리면 반응성이 끊기므로, 값은 렌더 안에서 스토어에서 읽는다.
- **스토어 주입**: 스토어 인스턴스는 `App`(또는 Provider)에서 한 번 만들어 React Context로 내려주고, 컴포넌트는 `useNotesStore()` 같은 훅으로만 접근한다(`Provider`/`inject`는 mobx-react 7에서 제거됨). Context 값은 교체하지 않고 스토어 내부 observable만 변경한다. 훅은 Provider 밖에서 쓰면 Error를 던진다.
- **로컬 상태 경계**: 폼 입력(`title/content/tags`와 태그 입력 중인 값), `saving`, 목록 필터(`filterTags`), UI 선택 상태(`selectedNoteId/isCreating`)는 기존대로 컴포넌트 로컬 `useState`로 둔다. 스토어에 넣는 것은 여러 컴포넌트가 공유하는 서버 데이터(`notes/loading/error`와 CRUD 액션)로 한정한다.
- **엄격 모드**: MobX 기본값(`enforceActions: "observed"`)을 유지하고 `configure`로 끄지 않는다. 스토어 밖에서 observable을 직접 수정하지 않는다(액션 메서드만 호출).
- **테스트**: 스토어는 컴포넌트 없이 클래스 단위로 테스트한다(`NotesStore.test.ts`, `api/`는 mock). 컴포넌트 테스트는 테스트용 스토어를 Provider로 주입한다.

### 에러 처리 / 사용자 피드백

- 검증/저장/삭제 실패는 호출 컴포넌트가 try/catch + `console.error`로만 처리한다(`alert()` 금지, 화면에는 노출되지 않음). 저장 중에는 `saving`으로 버튼을 비활성화한다.
- API 에러 메시지는 `error` state로 화면에 노출될 수 있으므로 **한국어**로 쓴다(`노트를 생성하지 못했습니다`).

### 네이밍

- 컴포넌트 내부 핸들러는 `handleXxx`, props 콜백은 `onXxx`(`onXxx={handleXxx}`로 연결). boolean은 `isXxx`.
- 생성/수정/삭제는 API와 Context 모두 `create/update/delete` + `Note`로 통일한다(`add/edit/remove` 금지). 조회만 `fetchNotes`.
- 파일명: 컴포넌트/Context는 PascalCase, 타입 파일은 엔티티 **단수**(`types/note.ts`), API·스토어는 리소스 **복수**(`api/notes.ts`, `NotesStore.ts`), Context는 `NotesStoreContext.tsx`. 타입명은 `XxxProps`, `XxxContextType`.

### 태그

- `Note.tags: string[]`. 태그 도입 전 노트는 `db.json`에 필드가 없으므로 **API 레이어에서 기본값을 보정**한다(새 필드도 동일). `db.json` 데이터를 일괄 수정하지 않는다.
- 입력은 칩 입력(`TagInput`)이다. Enter/쉼표로 한 개씩 추가하고 x 버튼·빈 입력창의 Backspace로 삭제한다. 규칙(trim, 빈 값 무시, 대소문자 구분, 노트 내 중복 불허, 20자 이하)은 순수 함수 `utils/tags.ts`의 `addTags`가 맡는다.
- 칩 목록(`tags`)·입력 중인 값·안내 문구는 `NoteEditor` 로컬 `useState`이며, [저장] 때 입력창에 남은 값까지 확정해 `createNote/updateNote`에 일괄 반영한다(즉시 저장 아님). 상세는 `docs/features/tag/`.
- 필터(`NoteList`)는 여러 태그를 동시에 선택하고 **모두 가진 노트만** 보여준다(AND). 같은 태그 재클릭/"필터 초기화"로 해제하며, 수정·삭제로 사라진 태그는 `activeTags`에서 자동 제외된다. 결과가 0개면 안내 문구를 표시한다.

### NoteEditor 폼 동기화

선택 노트가 바뀔 때 `useEffect`로 `title/content/tags`를 채우고 태그 입력값·안내 문구를 비운다. 의존성 배열에서 `selectedNote`를 빼고 `eslint-disable-line react-hooks/exhaustive-deps`로 억제했으므로, 수정 시 의도(노트 전환 시에만 리셋)를 깨지 않는다.

### UI / 스타일

- **스킬 기반 디자인 작업(필수)**: `src/components/*.tsx` 또는 `src/index.css`를 수정하거나 수정을 계획하는 모든 요청은 **파일을 읽기 전에 먼저 `design-system` 스킬을 호출**하고 그 절차를 따른다. 요청이 "위치 변경", "답답해 보여", "예쁘게"처럼 시각 표현이어도, 색·간격·클래스 변경이 아니어도 같다(새 컴포넌트, `index.css` 토큰 추가 포함). 편집 후 hook(`.claude/hooks/check-design.mjs`)이 위반을 알리면 같은 턴에 수정한다. 기능 구현 중 클래스를 함께 바꾸는 경우에도 같다.
- **디자인 시스템 필수 참조**: 스타일·UI 작업은 `docs/design-system/`(진입점 `README.md`의 작업별 색인)를 따른다. 규칙은 `.claude/rules/design-*.md`(경로별 자동 로드), `design-system` 스킬, 편집 후 hook(`.claude/hooks/check-design.mjs`), `design-reviewer` 에이전트가 보조한다. 문서와 현행 코드가 충돌하거나 값이 없으면(`open-questions.md`) 임의로 정하지 말고 사용자에게 확인한다.
- UI 문구는 한국어, 날짜는 `toLocaleDateString('ko-KR')`. `Note.id`는 `string`(json-server가 랜덤 문자열 부여, 숫자로 가정 금지).
- Tailwind CSS v4(`tailwind.config` 없음). 색상·간격·폰트·글자 크기 등 디자인 값은 `src/index.css`의 `@theme` 토큰만 사용한다(토큰 목록은 `docs/design-system/tailwind-mapping.md`). `shadow-[...rgba]`, `text-[10px]`, 인라인 `style` 같은 임의값은 금지이며, 값이 없으면 `@theme`에 토큰을 먼저 추가한다. 반복되는 클래스 묶음은 `@utility`로 정의한다(`section-label`, `btn-primary`, `ghost-border`).
- 반응형은 모바일 우선(`sm:/md:`로 확장). `Layout`은 `h-screen flex flex-col` + `flex-1 min-h-0` 구조로, 모바일에서는 사이드바가 위·메인이 아래로 쌓이고 `md` 이상에서 가로 배치된다(`calc(100vh - Npx)` 같은 매직넘버 금지).

## 도구 설정

- `tsc`가 `strict`, `noUnusedLocals`, `noUnusedParameters`로 동작하며 `npm run build`가 먼저 실행하므로, 미사용 변수가 있으면 빌드가 실패한다. 포맷은 `.prettierrc`(작은따옴표, 세미콜론, `printWidth: 100`)를 따른다.
- ESLint의 `react-refresh/only-export-components` 경고는 `NotesStoreContext.tsx`(Provider와 훅 동시 export)의 현행 구조로 인한 것이며 의도된 상태다.
- Windows 11 + PowerShell 환경이다. 경로/명령은 PowerShell 기준으로 안내한다.

### Git hook (husky)

`husky`(v9) + `lint-staged` + `commitlint`로 커밋 전에 코드와 메시지를 검사한다. `npm install` 시 `prepare` 스크립트(`husky`)가 `core.hooksPath`(`.husky/_`)를 자동 설정한다.

- **`.husky/pre-commit`**: `npx lint-staged`. 스테이징된 파일에만 실행한다(`package.json`의 `lint-staged` 블록).
  - `*.{ts,tsx}` → `eslint --fix`, `prettier --write`
  - `*.{json,css,md,html}` → `prettier --write`
  - ESLint 에러가 있으면 커밋이 막히고 변경은 원상 복구된다. `db.json`은 `.prettierignore`로 포맷 대상에서 제외한다.
- **`.husky/commit-msg`**: `npx --no -- commitlint --edit $1`. 규칙은 `commitlint.config.mjs`에 둔다.
  - 형식은 `type: 한국어 제목`이며, type은 `feat|fix|refactor|test|docs|chore|style`만 허용한다.
  - 제목은 필수이며 50자 이하, 마침표 금지, `subject-case: lower-case`다. **본문은 선택**이다(`body-empty` 비활성).
  - 본문을 쓰면 제목 아래 빈 줄이 필수(`body-leading-blank`)이고, 본문 한 줄은 100자를 넘지 않는다(`body-max-line-length`, config-conventional 기본값).
  - 예: `git commit -m "feat: 노트 검색 추가"`, 본문이 있으면 `git commit -m "feat: 노트 검색 추가" -m "제목·태그 필터를 함께 적용"`
- hook 파일(`.husky/*`)은 **LF 줄바꿈**을 유지한다(CRLF면 Git Bash에서 실패할 수 있음). `--no-verify`로 hook을 우회하지 않는다.
- hook 변경 후에는 실제 커밋 대신 `sh .husky/commit-msg <메시지 파일>`로 검사해 본다. 규칙을 바꿀 때는 통과/거부 케이스를 모두 확인한다.
