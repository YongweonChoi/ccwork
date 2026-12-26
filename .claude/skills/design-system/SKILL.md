---
name: design-system
description: UI를 만들거나 바꾸는 모든 작업(새 컴포넌트, className 수정, Tailwind 클래스, 색·간격·여백·크기·타이포·그림자·테두리, 버튼·입력·카드·태그 칩·레이아웃의 모양 변경, 요소의 위치·배치·정렬·순서 변경, "답답하다/어색하다/예쁘게/깔끔하게/눈에 띄게" 같은 보이는 모습에 대한 요청, 디자인·스타일·UI·화면 개선 요청, index.css 토큰 추가)에서 코드를 읽거나 쓰기 전에 먼저 사용한다. src/components 파일을 수정하는 요청이면 시각 변경이 주목적이 아니어도 사용한다. 기능 구현 중 클래스를 함께 바꾸는 경우도 포함한다. 이 프로젝트의 디자인 시스템 "The Digital Atelier"의 작업별 문서 색인과 점검 절차를 제공한다.
---

# 디자인 시스템 작업 절차

문서 본문은 `docs/design-system/`에 있다. 이 스킬은 **어느 파일을 읽을지**와 **끝나기 전에 무엇을 점검할지**만 정한다. 필요한 파일만 읽는다.

## 1. 작업 종류를 정하고 해당 파일만 읽는다

| 작업                       | 읽을 파일(`docs/design-system/` 기준) |
| -------------------------- | ------------------------------------- |
| 색                         | `foundations/color.md`                |
| 글꼴·크기·라벨             | `foundations/typography.md`           |
| 여백·간격                  | `foundations/spacing.md`              |
| 그림자·테두리·떠 있는 요소 | `foundations/elevation.md`            |
| 모서리                     | `foundations/radius.md`               |
| 버튼                       | `components/button.md`                |
| 입력·라벨                  | `components/input.md`                 |
| 카드·목록·선택/hover       | `components/card-list.md`             |
| 태그 칩·필터 칩            | `components/tag-chip.md`              |
| 헤더·사이드바·반응형       | `components/layout.md`                |
| 토큰·유틸리티 추가         | `tailwind-mapping.md`                 |

두 가지 이상이 섞이면 해당 파일들만 읽는다. 전체를 읽지 않는다.

## 2. 구현한다

- 디자인 값은 `src/index.css`의 `@theme` 토큰 클래스만 쓴다. 클래스 목록은 `tailwind-mapping.md`.
- 값이 문서에 없거나 `open-questions.md`에 있으면 **임의로 정하지 말고 사용자에게 묻는다.**
- 토큰·유틸리티를 바꿨다면 `tailwind-mapping.md`와 관련 문서의 "구현 현황"을 같이 고친다.

## 3. 끝나기 전에 점검한다

1. `rules/do.md`, `rules/dont.md`를 규칙 ID(D1…, N1…) 기준으로 훑는다.
2. 편집 후 hook(`.claude/hooks/check-design.mjs`)이 낸 위반 메시지가 없는지 확인한다.
3. 여러 파일을 바꿨거나 새 컴포넌트를 만들었다면 `design-reviewer` 에이전트에 변경 파일 목록을 넘겨 점검한다.
4. 프로젝트 규칙에 따라 `npm run build`와 `npm test`를 실행해 결과를 보고한다.
