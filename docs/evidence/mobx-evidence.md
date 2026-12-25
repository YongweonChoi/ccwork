# MobX 적용 증빙

작성일: 2026-12-25 · 대상 저장소: `YongweonChoi/ccwork` · 기준 커밋: `4b544c5` (변경 범위 `2e573f2..4b544c5`)

전역 상태 관리를 React Context(`NotesContext`)에서 **MobX 스토어**로 전환했고, 그 결과를 코드·테스트·빌드·화면·문서로 확인한 기록이다.

## 1. 요약

| 항목 | 결과 |
|---|---|
| 상태 관리 방식 | `NotesContext`(Context + `useState`) → `NotesStore`(MobX) + `NotesStoreContext`(주입용 Context) |
| 사용 패키지 | `mobx` 7.1.8, `mobx-react-lite` 5.1.4 (`npm ls` 확인) |
| 구 코드 잔존 여부 | `src/`에 `NotesContext`, `useNotes(`, `NotesProvider` 없음 (grep 확인) |
| 테스트 | `NotesStore.test.ts` 6개 통과 |
| 빌드 | `npm run build`(tsc + vite build) 통과 |
| 린트 | 에러 0, 경고 1 (아래 6장 참고) |

## 2. 코드 증빙

`src/`(테스트 파일 제외)에서 MobX 관련 심볼을 검색한 결과다.

| 위치 | 내용 |
|---|---|
| `stores/NotesStore.ts:1` | `import { makeAutoObservable, runInAction } from 'mobx'` |
| `stores/NotesStore.ts:13` | `makeAutoObservable(this, {}, { autoBind: true })` |
| `stores/NotesStore.ts:24,29,33,42,49,56` | `runInAction(...)` 6곳. `await` 이후의 상태 변경 |
| `components/NoteList.tsx:13` | `observer(function NoteList ...)`, `useNotesStore()` 사용 |
| `components/NoteEditor.tsx:20` | `observer(function NoteEditor ...)`, `useNotesStore()` 사용 |
| `components/NoteStats.tsx:5` | `observer(function NoteStats ...)`, `notes`와 `allTags` 구독 |
| `context/NotesStoreContext.tsx:20` | `useNotesStore()` 훅, Provider 밖 사용 시 Error |

스토어 구성(`stores/NotesStore.ts`):

- observable: `notes`, `loading`, `error`
- computed: `allTags` getter (중복 제거, 가나다순)
- action: `fetchNotes`, `createNote`, `updateNote`, `deleteNote`
- CRUD 액션은 에러를 catch하지 않고 호출자에게 전파한다. 갱신은 서버 응답 후 반영한다.

## 3. 테스트·빌드 증빙

`npm test` 결과: `src/stores/NotesStore.test.ts` 6 passed.

1. `fetchNotes` 성공 시 `notes`를 채우고 `loading`을 해제한다
2. `fetchNotes` 실패 시 `error`를 저장하고 `loading`을 해제한다
3. `createNote` / `updateNote` / `deleteNote`가 서버 응답 후 상태를 반영한다
4. 액션 실패 시 에러를 전파하고 상태는 바뀌지 않는다
5. `allTags`는 중복을 제거하고 가나다순으로 정렬한다
6. 구조 분해한 액션도 `this`가 유지된다 (`autoBind`)

`npm run build`: `tsc` 타입체크와 `vite build` 모두 통과했다.

## 4. 화면 증빙

| 파일 | 설명 |
|---|---|
| [`01-app-before.png`](./01-app-before.png) | 노트 4개 상태. 하단 `NoteStats`가 "전체 4개 · 태그 0개" |
| [`02-app-after-note-added.png`](./02-app-after-note-added.png) | 태그(`mobx`, `테스트`)가 있는 노트를 추가한 상태. "노트 5개", "전체 5개 · 태그 2개", 태그 필터 생성 |
| [`03-architecture-deps.png`](./03-architecture-deps.png) | 갱신한 모듈 의존성 다이어그램. `NotesStore`, `NotesStoreContext`, `NoteStats`, `observer`, `mobx`, `mobx-react-lite` 표시 |

- `NoteStats`와 태그 필터 버튼은 스토어의 computed `allTags`를 읽는다. 노트가 추가되면 이 값이 다시 계산되고, 이를 읽는 `observer` 컴포넌트가 갱신된다.
- 02번 이미지는 API로 노트를 추가한 뒤 페이지를 다시 불러온 화면이다. 새로고침 없는 반응성은 별도로 확인했다(5장).

## 5. 동작(반응성) 확인 기록

개발 서버에서 UI의 "+ 새 노트"로 노트를 저장했을 때, **새로고침 없이** 아래 값이 바뀌는 것을 브라우저에서 확인했다.

- 목록 헤더: 노트 4개 → 5개
- `NoteStats`: 전체 4개 · 태그 0개 → 전체 5개 · 태그 2개
- 태그 필터 버튼 `#mobx`, `#테스트` 생성

이 확인은 수동으로 했으며 스크린샷 파일로 저장하지는 않았다. 확인 후 `db.json`은 `git checkout -- db.json`으로 원복했다.

## 6. 한계와 참고

- **ESLint 경고 1건**: `NotesStoreContext.tsx`의 `react-refresh/only-export-components`. Provider와 훅을 한 파일에서 export해서 생기며, 기존 `NotesContext.tsx`와 같은 유형이고 `CLAUDE.md`에 의도된 상태로 기재돼 있다.
- **자동화된 컴포넌트 테스트 없음**: 테스트는 스토어 단위 테스트뿐이다. `observer` 컴포넌트의 렌더링 반응성은 자동 테스트가 아니라 수동 확인(5장)에 근거한다.
- **PR #1**: 리뷰 기록용으로 `pre-mobx` base PR을 열었으나, base 브랜치를 삭제하면서 자동으로 닫혔다(CLOSED). 변경 자체는 `main`에 반영돼 있다.

## 7. 관련 커밋

| 커밋 | 내용 |
|---|---|
| `a89ea02` | refactor: 전역 상태를 Context에서 MobX 스토어로 전환 |
| `165ac32` | feat: 전체 노트·태그 수를 보여주는 NoteStats 컴포넌트 추가 |
| `1309af2` | docs: CLAUDE.md에 MobX 상태 관리 규칙 추가 및 구조 설명 갱신 |
| `75f449a` | docs: 아키텍처 페이지를 MobX 스토어 구조로 갱신 |
| `4b544c5` | docs: MobX 적용 증빙 화면 추가 |

관련 문서: `CLAUDE.md`("상태 관리 (MobX)" 섹션), `docs/architecture/index.html`(아키텍처 다이어그램)
