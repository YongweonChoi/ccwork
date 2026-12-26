# 디자인 시스템: The Digital Atelier

Stitch가 제공한 노트 앱 디자인 시스템을 정리한 문서다. **모든 스타일·UI 작업은 이 문서의 규칙을 따른다.** 필요한 파일만 골라 읽도록 작업별 색인을 둔다.

## 1. Creative North Star: The Curated Archive

고급 디지털 아틀리에의 철학을 따른다. Notion의 실용성에서 출발하되 **Soft Minimalism**으로 나아간다. 각 "Today I Learned"(TIL) 노트를 데이터가 아니라 개인 박물관의 소장품처럼 다룬다.

- **Intentional Asymmetry**와 **Tonal Depth**로 흔한 SaaS 느낌을 벗어난다.
- 콘텐츠를 테두리 상자에 가두지 않는다. 정제된 중립 색 레이어 위에 띄워서 타이포그래피가 숨 쉬게 한다.
- UI는 배움의 "조용한 순간"을 방해하지 않는다.

## 2. 핵심 원칙 (5줄)

1. **No-Line**: 구획을 나누는 1px 실선은 금지한다. 경계는 배경색 차이로만 만든다.
2. **Surface 계층**: `surface` → `surface_container_*` 단계를 종이처럼 겹쳐 깊이를 만든다.
3. **Typography 중심**: Inter 하나로 크기와 굵기만 조절해 위계를 세운다. 아이콘은 기능이 분명할 때만 쓴다.
4. **Soft Lift**: 기본 그림자 대신 톤 레이어링을 쓴다. 떠 있는 요소에만 넓고 옅은 Ambient Shadow를 쓴다.
5. **절제된 강조색**: `tertiary`(#0053dc)는 의도가 담긴 액션에만 쓴다.

## 3. 작업별 색인 (필요한 것만 읽는다)

| 하려는 작업                | 읽을 파일                                                                 |
| -------------------------- | ------------------------------------------------------------------------- |
| 색을 바꾸거나 고른다       | [foundations/color.md](./foundations/color.md)                            |
| 글꼴·글자 크기·라벨        | [foundations/typography.md](./foundations/typography.md)                  |
| 여백·간격·정렬             | [foundations/spacing.md](./foundations/spacing.md)                        |
| 그림자·테두리·떠 있는 요소 | [foundations/elevation.md](./foundations/elevation.md)                    |
| 모서리 둥글기              | [foundations/radius.md](./foundations/radius.md)                          |
| 버튼                       | [components/button.md](./components/button.md)                            |
| 입력 필드·라벨             | [components/input.md](./components/input.md)                              |
| 카드·목록·선택/hover 상태  | [components/card-list.md](./components/card-list.md)                      |
| 태그 칩·필터 칩            | [components/tag-chip.md](./components/tag-chip.md)                        |
| 헤더·사이드바·반응형       | [components/layout.md](./components/layout.md)                            |
| 토큰 추가·Tailwind 클래스  | [tailwind-mapping.md](./tailwind-mapping.md)                              |
| 모든 UI 작업(마지막 점검)  | [rules/do.md](./rules/do.md), [rules/dont.md](./rules/dont.md)            |
| 값이 없거나 애매할 때      | [open-questions.md](./open-questions.md) → 임의 결정 말고 사용자에게 확인 |

## 4. 사용 규칙

- 토큰 값(hex, rem, 불투명도)은 원문 그대로 유지한다. 구현 정본은 `src/index.css`의 `@theme`이다.
- 원문에 없는 값은 임의로 만들지 않는다. [open-questions.md](./open-questions.md)를 확인하고 사용자에게 묻는다.
- 규칙은 ID(`D1`…, `N1`…)로 참조한다. `.claude/hooks/check-design.mjs`가 일부(N1·N2·N3·N10·N12, D12)를 편집 직후 자동 검사한다.
- 토큰명(`surface_container_low` 등)은 원문 영어를 유지한다.
