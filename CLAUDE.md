# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 목적

React 19 + TypeScript + Vite 기반 **노트 앱 실습(강의)용 프로젝트**. 노트 CRUD(생성/조회/수정/삭제)와 **태그**(입력/표시/다중 필터)가 구현된 작은 코드베이스이며, 강의에서 기능을 단계적으로 추가하는 용도다. 신규 기능은 이 베이스 위에 확장하는 것이 의도다.
- 백엔드는 별도 서버가 없고 **json-server**(`db.json`)가 REST API 역할을 한다.

## 명령어

```bash
npm install            # 의존성 설치
npm run dev            # Vite(5173) + json-server(3001) 동시 실행 (concurrently)
npm run server         # json-server만 실행 (db.json --watch)
npm run build          # tsc 타입체크 후 vite build
npm run lint           # eslint . --fix (자동 수정 포함)
npm run format         # prettier --write .
npm test               # vitest run (1회 실행)
npm run test:watch     # vitest watch
npx vitest run src/components/NoteItem.test.tsx   # 단일 테스트 파일
npx vitest run -t "테스트 이름"                    # 이름으로 필터
```

- 앱: http://localhost:5173 / API: http://localhost:3001/notes
- `npm run dev`는 `db.json`을 직접 수정한다(`--watch`). 개발 중 생성/수정/삭제하면 `db.json`이 git diff에 잡히므로 커밋 시 의도치 않은 데이터 변경이 섞이지 않게 주의한다.
- 현재 테스트 파일은 없다(`src/test-setup.ts`에 `@testing-library/jest-dom` 설정만 존재). 테스트 설정은 `vite.config.ts`의 `test` 블록(jsdom, globals: true)에 있다.

## 디렉토리 구조

```
ccwork/
├── db.json                  # json-server 데이터 (REST API 역할, dev 중 직접 수정됨)
├── index.html               # Vite 진입 HTML (Boogaloo 폰트 로드)
├── vite.config.ts           # Vite + @tailwindcss/vite + vitest(jsdom, globals) 설정
├── eslint.config.js         # ESLint 9 flat config
├── .prettierrc              # Prettier 설정
├── tsconfig.json            # 앱 TypeScript 설정 (strict)
├── tsconfig.node.json       # vite.config.ts 등 Node 측 설정
├── CLAUDE.md / README.md
└── src/
    ├── main.tsx             # 진입점: StrictMode + createRoot → <App />
    ├── App.tsx              # NotesProvider 구성, UI 선택 상태(selectedNoteId/isCreating)
    ├── index.css            # Tailwind import, @theme 토큰, @utility(section-label), base 스타일
    ├── test-setup.ts        # @testing-library/jest-dom 설정
    ├── types/
    │   └── note.ts          # Note, NoteInput 타입
    ├── api/
    │   └── notes.ts         # json-server REST 호출(fetch 래퍼), normalizeNote
    ├── context/
    │   └── NotesContext.tsx # NotesProvider + useNotes (notes/loading/error + CRUD 액션)
    └── components/
        ├── Layout.tsx       # 헤더 + 사이드바/메인 슬롯 레이아웃(반응형)
        ├── NoteList.tsx     # 목록, loading/error/empty 분기, 태그 필터, 삭제 처리
        ├── NoteItem.tsx     # 노트 카드(제목/내용/태그 칩/날짜)
        └── NoteEditor.tsx   # 신규/수정 겸용 폼(제목/내용/태그)
```

- 새 파일 위치 규칙: 타입은 `types/`, HTTP 호출은 `api/`, 전역 상태는 `context/`, UI는 `components/`. 테스트는 대상 파일 옆에 둔다(`NoteItem.test.tsx`). 별도의 `hooks/`, `utils/`, `pages/` 디렉토리는 아직 없으므로, 필요할 때만 만든다.
- `dist/`, `node_modules/`는 git에서 제외된다(`.gitignore`).

## 아키텍처

단방향 데이터 흐름의 3계층 구조:

```
types/note.ts  ←  api/notes.ts  ←  context/NotesContext.tsx  ←  components/*
(타입)            (fetch 래퍼)      (전역 상태 + CRUD 액션)         (UI)
```

컴포넌트 트리와 상태 위치:

```
main.tsx
└─ App                       [useState] selectedNoteId, isCreating
   └─ NotesProvider          [Context]  notes, loading, error, createNote/updateNote/deleteNote
      └─ Layout              (onNewNote, sidebar, main 슬롯)
         ├─ sidebar: NoteList   [useState] filterTags      ← useNotes()
         │            └─ NoteItem × N    (데이터 표시 + onSelect/onDelete 콜백 호출)
         └─ main:    NoteEditor [useState] title, content, tagsInput, saving  ← useNotes()
```

- **선택**: `NoteList` → (`onSelect`) → `App`의 `selectedNoteId` 갱신 → `NoteEditor`가 `selectedNoteId`로 `notes`에서 노트를 조회해 폼을 채운다.
- **삭제**: `NoteList.handleDelete` → `deleteNote`(Context) → 성공 시 `onDeleted(id)` → `App`이 삭제된 노트가 선택 중이면 `selectedNoteId`를 해제한다.
- **저장**: `NoteEditor.handleSave` → `createNote`/`updateNote` → 서버 응답 후 Context의 `notes` 갱신 → `onDone`으로 `isCreating` 해제.

- **`src/api/notes.ts`**: `fetch` 기반 REST 호출만 담당. `API_URL`이 `http://localhost:3001`로 하드코딩되어 있다. 응답이 `!res.ok`이면 `Error`를 throw한다.
  - `createNote`/`updateNote`가 **`createdAt`/`updatedAt` 타임스탬프를 클라이언트에서 생성**한다(서버가 채우지 않음). 새 필드 추가 시에도 이 레이어에서 처리한다.
  - `updateNote`는 `PATCH`(부분 수정)를 사용한다.
  - 모든 응답 노트는 `normalizeNote`를 거쳐 `tags ?? []`로 보정한다(아래 "태그" 참고).
- **`src/context/NotesContext.tsx`**: `NotesProvider`가 `notes/loading/error`와 `createNote/updateNote/deleteNote`를 제공하고, 컴포넌트는 `useNotes()` 훅으로만 접근한다(Provider 밖이면 throw).
  - 갱신 방식은 **서버 응답 후 로컬 state 반영**(낙관적 업데이트 아님). 액션은 에러를 catch하지 않고 호출자에게 전파한다 → 에러 처리(try/catch + `console.error`)는 호출 컴포넌트 책임.
  - 마운트 시 `useEffect`로 `fetchNotes()` 1회 호출. 초기 로딩 에러는 `error` state로 노출된다.
- **`src/App.tsx`**: UI 선택 상태(`selectedNoteId`, `isCreating`)만 `useState`로 보유(Context에 넣지 않음). `Layout`에 `sidebar`/`main`을 슬롯(ReactNode props)으로 주입하는 구성이다.
  - 편집 모드는 `isCreating`(신규) vs `selectedNoteId`(수정) 두 값의 조합으로 결정된다. 둘 다 없으면 빈 상태 화면.
- **컴포넌트**: `Layout`(헤더+사이드바/메인 레이아웃) → `NoteList`(목록, loading/error/empty 분기 + 태그 필터 바 + 삭제 처리) → `NoteItem`(카드, 데이터/태그 칩 표시 + 선택/삭제 콜백 호출만 담당), `NoteEditor`(폼, 신규/수정 겸용, 태그 입력 포함).

### 태그

- `Note.tags: string[]`. `tags` 도입 전에 저장된 노트는 `db.json`에 필드가 없으므로 `api/notes.ts`의 `normalizeNote`가 `tags ?? []`로 보정한다(컴포넌트는 항상 배열로 가정). 새 필드를 추가할 때도 같은 방식으로 API 레이어에서 기본값을 보정하고, `db.json` 데이터를 직접 일괄 수정하지 않는다.
- **입력**: `NoteEditor`가 쉼표 구분 텍스트(`tagsInput` state)를 `parseTags`(trim, 빈 값/중복 제거)로 배열화해 저장한다. 노트 전환 시 `selectedNote.tags.join(', ')`로 폼을 채운다.
- **표시**: `NoteItem`이 `#태그` 칩으로 표시한다(태그가 없으면 영역 미출력).
- **필터**: `NoteList`가 로컬 `filterTags: string[]` state로 처리한다. 여러 태그를 동시에 선택할 수 있고(같은 태그를 다시 누르면 해제, "필터 초기화"로 전체 해제), 선택한 태그를 **모두** 가진 노트만 보여준다(AND). 태그 목록은 전체 노트에서 파생(중복 제거, 가나다순)하며, 필터 중인 태그가 수정/삭제로 사라지면 해당 태그는 자동 해제된다(`activeTags`). AND 조건이라 결과가 0개일 수 있으므로 빈 결과 안내 문구를 표시한다.

## 구현 패턴 / 컨벤션

### 컴포넌트 구현 패턴

- 함수 선언 + named export(`export function X`), `App`만 default export. `any` 사용 금지.
- Props는 컴포넌트 바로 위에 `interface XxxProps`로 정의하고, 시그니처에서 구조 분해(`{ a, b }: XxxProps`)한다. `React.FC`는 쓰지 않는다. Provider의 `children`도 예외 없이 `interface XxxProviderProps`로 정의한다(인라인 타입 금지).
- 파일 하나에 컴포넌트 하나. 컴포넌트 파일은 `src/components/`에 둔다(파일명 = 컴포넌트명, PascalCase).
- 훅 순서: `useNotes()` 등 Context 훅 → `useState` → 파생값(`notes.find(...)`) → `useEffect` → 이벤트 핸들러 → 조기 return(빈/로딩/에러 상태) → 메인 JSX.
- 조기 return 분기는 `loading` → `error` → `empty` → 정상 순서로 처리한다(`NoteList` 참고). 파생값은 state로 복제하지 않고 렌더 중에 계산한다.
- 조합: 레이아웃 컴포넌트는 `ReactNode` props(슬롯)로 자식 영역을 받는다(`Layout`의 `sidebar`/`main`).
- 리스트 렌더링은 `key={note.id}`를 쓴다(index 금지). 중첩 클릭 요소(삭제 버튼 등)는 `e.stopPropagation()`으로 부모 클릭과 분리한다.
- 조건부 클래스는 템플릿 리터럴 + 삼항(`isSelected ? '...' : '...'`)으로 처리한다(`clsx` 등 클래스 유틸 라이브러리는 사용하지 않는다).
- JSX 영역 구분 주석은 `{/* 섹션명 */}` 형태의 한국어 주석을 쓴다.

### 상태 관리

- React Context + `useState`만 사용(외부 상태 라이브러리 없음). 새 상태 라이브러리를 추가하지 않는다.
- **서버 데이터**(`notes/loading/error`)는 `NotesContext`, **UI 상태**(선택/생성 모드)는 `App`의 `useState`, **폼 입력값(`title/content/tagsInput`)/`saving`/목록 필터(`filterTags`)** 같은 일시적 상태는 해당 컴포넌트의 로컬 `useState`에 둔다.
- 상태 변경은 `setX((prev) => ...)` 함수형 업데이트로 한다(`[...prev, x]`, `prev.map`, `prev.filter` 등 불변 갱신).
- 비동기 요청 상태는 `loading`(boolean, 초기값 `true`) + `error`(`string | null`) 두 state로 표현한다.
- 컴포넌트는 `useNotes()`로만 Context에 접근한다. `useContext(NotesContext)`를 직접 호출하지 않는다.
- 새 Context를 만들 때는 `createContext<T | null>(null)` + `useXxx()` 훅(Provider 밖이면 throw) 패턴을 따른다.

### API 호출 패턴

- 모든 HTTP 호출은 `src/api/`의 함수로만 한다. 컴포넌트/Context에서 `fetch`를 직접 호출하지 않는다.
- 함수는 `async function` + 명시적 반환 타입(`Promise<Note[]>`, `Promise<void>` 등)을 선언한다.
- URL은 `` `${API_URL}/notes/${id}` `` 템플릿 리터럴로 만든다. 쓰기 요청(POST/PATCH)은 `headers: { 'Content-Type': 'application/json' }` + `body: JSON.stringify(...)`.
- 메서드 매핑: 목록 `GET`, 생성 `POST`, 부분 수정 `PATCH`, 삭제 `DELETE`(`PUT` 미사용).
- 응답 처리 순서: `fetch` → `if (!res.ok) throw new Error('...')` → `return normalizeNote(await res.json())`(삭제는 반환값 없음, 목록은 `map(normalizeNote)`). 에러 메시지는 화면(`error` state)에 노출될 수 있으므로 **한국어**로 쓴다(`노트를 생성하지 못했습니다` 형식).
- 생성 입력 타입은 `NoteInput`(`types/note.ts`, `Note`에서 id/타임스탬프 제외), 수정 입력 타입은 `Partial<NoteInput>`. Context 액션도 같은 객체 시그니처(`createNote(note)`, `updateNote(id, updates)`)를 쓴다. 서버가 채우지 않으므로 `createdAt`/`updatedAt`은 API 레이어에서 `new Date().toISOString()`으로 넣는다.
- API 레이어는 try/catch로 에러를 삼키지 않는다. Context는 `api.xxx()` 호출 후 성공 시에만 state를 갱신하고(`import * as api from '../api/notes'`), 컴포넌트가 최종적으로 try/catch + `console.error`로 처리한다(`alert` 사용 금지).
- 비동기 코드는 `.then/.catch` 체인 대신 `async/await` + try/catch/finally로 통일한다. `useEffect` 안에서는 내부 async 함수를 정의해 호출한다(`NotesProvider`의 `loadNotes` 참고). `catch (e)`의 `e`는 `unknown`이므로 `e instanceof Error`로 좁혀서 쓴다.
- 초기 데이터 로딩 에러만 Context의 `error` state에 저장하고(`console.error`도 함께), 그 외 액션 에러는 호출 컴포넌트가 처리한다.

### 네이밍 패턴

- **파일**: 컴포넌트/Context는 PascalCase(`NoteItem.tsx`, `NotesContext.tsx`), 그 외(`api`, `types`)는 camelCase 소문자. 단수/복수 규칙: **타입 파일은 엔티티 단수**(`types/note.ts`), **API·Context는 컬렉션(리소스) 복수**(`api/notes.ts`, `NotesContext.tsx`). 테스트는 대상 파일 옆에 `<대상>.test.tsx`.
- **변수/함수**: camelCase. boolean은 `is` 접두사(`isSelected`, `isCreating`) 또는 상태 형용사/동명사(`loading`, `saving`).
- **이벤트 핸들러**: 컴포넌트 내부 핸들러는 `handle<대상/동작>`(`handleSelectNote`, `handleSave`), **props로 받는 콜백**은 `on<동작>`(`onSelect`, `onDone`, `onNewNote`)로 짓는다. App에서 `onXxx={handleXxx}` 형태로 연결한다.
- **state**: `[value, setValue]` 쌍(`[title, setTitle]`). 선택 대상은 객체 대신 id를 저장(`selectedNoteId`)하고 렌더 중에 조회한다.
- **CRUD 동사**: 생성/수정/삭제는 API 함수와 Context 액션 모두 `create/update/delete` + `Note`(`createNote`, `updateNote`, `deleteNote`)로 통일한다(`add/edit/remove` 사용 금지). 조회만 API에서 `fetchNotes`. Context는 `import * as api`로 가져오므로 이름이 같아도 `api.createNote`로 구분된다.
- **타입**: 도메인 타입은 `Note`, Props는 `<컴포넌트명>Props`, Context 값 타입은 `<Context명>Type`(`NotesContextType`). 타입 이름에 `I` 접두사를 쓰지 않는다.
- **상수**: 모듈 레벨 상수는 `UPPER_SNAKE_CASE`(`API_URL`).

### 기타 컨벤션

- **`NoteEditor` 폼 동기화**: 선택 노트가 바뀔 때 `useEffect`로 로컬 `title/content/tagsInput` state를 채운다. 의존성 배열에 `selectedNote`를 빼고 `eslint-disable-line react-hooks/exhaustive-deps`로 억제해 두었으므로, 이 effect를 수정할 때 의도(노트 전환 시에만 리셋)를 깨지 않도록 한다.
- **사용자 피드백**: 검증/저장/삭제 실패는 `console.error`로만 처리한다(`alert()` 사용 금지, 사용자 화면에는 노출되지 않음). 저장 중에는 `saving`으로 버튼을 비활성화한다.
- **UI 문구는 한국어**(예: "새 노트", "저장 중...", "(제목 없음)"). 날짜 표시는 `toLocaleDateString('ko-KR')`.
- **스타일링**: Tailwind CSS v4(`@tailwindcss/vite`, `tailwind.config` 없음). 디자인 토큰은 `src/index.css`의 `@theme` 블록(`--color-background/card/foreground/muted/muted-foreground/border/destructive`)에 정의되어 있고, `bg-card`, `text-muted-foreground` 같은 **시맨틱 유틸리티만** 사용한다(하드코딩 색상 지양). 그림자(`shadow-header/panel/item-hover/item-selected`), 폰트(`font-display`), 작은 글자(`text-2xs`)도 `@theme` 토큰을 쓰고, `shadow-[...rgba]`, `text-[10px]`, 인라인 `style` 같은 임의값은 쓰지 않는다. 필요한 값이 없으면 `@theme`에 토큰을 먼저 추가한다. 반복되는 클래스 묶음은 `index.css`의 `@utility`로 정의한다(`section-label`). 카드는 `rounded-2xl/3xl`, 버튼은 `rounded-xl` + `hover:opacity-75`가 공통 패턴.
- **반응형**: 모바일 우선으로 작성하고 `sm:/md:`로 확장한다. `Layout`은 모바일에서 사이드바가 위, 메인이 아래(세로)로 쌓이고 `md` 이상에서 가로 배치된다. 고정 너비(`w-72`)는 `md:` 이상에만 적용하고, 높이 계산용 매직넘버(`calc(100vh - Npx)`)는 쓰지 않고 `h-screen flex flex-col` + `flex-1 min-h-0`로 처리한다.
- **ID**: `Note.id`는 `string`이다. json-server가 신규 노트에 랜덤 문자열 id를 부여하므로 숫자로 가정하지 않는다.

## 도구 설정

- **TypeScript**: `strict`, `noUnusedLocals`, `noUnusedParameters` 활성화. `npm run build`가 `tsc`를 먼저 실행하므로 미사용 변수가 있으면 빌드가 실패한다.
- **Prettier**: 세미콜론 사용, 작은따옴표, 2칸 들여쓰기, trailing comma `all`, `printWidth: 100`.
- **ESLint 9 flat config**(`eslint.config.js`): `typescript-eslint` recommended + `react-hooks` + `react-refresh/only-export-components`(warn). 컴포넌트 파일에서 컴포넌트 외 값을 export하면 경고가 난다(`NotesContext.tsx`는 Provider와 훅을 함께 export하는 현행 구조).
- 이 프로젝트는 Windows 11 + PowerShell 환경에서 개발한다. 경로/명령은 PowerShell 기준으로 안내한다.
