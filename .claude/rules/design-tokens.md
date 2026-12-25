---
paths:
  - 'src/index.css'
---

# 디자인 토큰(`@theme`) 수정 규칙

- 토큰 값(hex, rem, 불투명도)은 `docs/design-system/foundations/*.md`의 원문 값을 그대로 쓴다. 바꾸거나 새로 만들지 않는다.
- 원문에 없는 값(destructive, disabled, Ambient Shadow offset, 카드 radius 등)이 필요하면 `docs/design-system/open-questions.md`를 확인하고 **사용자에게 먼저 묻는다**.
- Tailwind 전역 `--spacing`은 바꾸지 않는다. 이름 있는 토큰(`--spacing-rhythm` 등)을 추가한다.
- 반복되는 클래스 묶음은 `@utility`로 정의한다. 새 `@utility`는 쓰일 곳이 있을 때만 만든다.
- 토큰·유틸리티를 추가하거나 삭제하면 `docs/design-system/tailwind-mapping.md`의 구현 현황 표와 해당 `foundations/*`·`components/*`의 "구현 현황"을 같은 변경에서 갱신한다.
- 삭제한 옛 토큰(`background`, `card`, `foreground`, `muted`, `muted-foreground`, `border`, `shadow-header/panel/item-*`)을 되살리지 않는다(N12).
