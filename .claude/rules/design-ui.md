---
paths:
  - 'src/**/*.tsx'
---

# UI 컴포넌트 디자인 규칙 (요약)

전체 규칙은 `docs/design-system/`. 작업 종류별 파일은 `docs/design-system/README.md`의 색인을 따른다.

- **No-Line (N3, N4, N5)**: 구획·사이드바·목록 구분에 `border-b/t/r/l`, `h-px`를 쓰지 않는다. 배경색 차이(`bg-surface` ↔ `bg-surface-container-low`)와 간격으로 나눈다. `border-none`, `ghost-border`는 허용한다.
- **토큰만 사용 (N10, N12, D11)**: 디자인 값은 `src/index.css` `@theme` 토큰만 쓴다. `text-[10px]`, `shadow-[...]`, 인라인 `style`과 옛 토큰(`bg-card`, `text-foreground`, `text-muted-foreground`, `bg-muted`, `border-border`)은 금지다.
- **색 (N1, D4, D5, N7)**: 순수 검정 금지, 본문 `text-on-surface-variant`, 강조 `text-on-surface`. `tertiary`는 Primary 버튼·포커스처럼 의도가 담긴 액션에만 쓴다.
- **깊이 (N2, N8, D9)**: 기본 그림자(`shadow-sm/md/…`) 금지. 일반 카드는 `bg-surface-container-lowest`를 밝은 배경 위에 올려 구분한다.
- **버튼·입력 (D8, D10, N9)**: Primary는 `btn-primary rounded-md`, 입력은 `ghost-border`(포커스 시 tertiary), 라벨은 입력 위 `section-label`.
- **입력 접근성 (D12)**: 모든 `input`/`textarea`/`select`에 `aria-label`을 둔다(`aria-labelledby` 또는 `id` + `<label htmlFor>`도 허용). hook이 자동 검사한다.
- **아이콘·이모지 (N6)**: 기능이 분명하지 않으면 추가하지 않는다.
- **값이 없으면 (N11)**: destructive·disabled 색 등 원문에 없는 값은 `docs/design-system/open-questions.md`를 확인하고 사용자에게 묻는다. 임의로 만들지 않는다.
- 편집 후 `.claude/hooks/check-design.mjs`가 위반을 알려주면 즉시 고친다. 큰 UI 변경 뒤에는 `design-reviewer` 에이전트로 점검한다.
