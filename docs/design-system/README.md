# 디자인 시스템: The Digital Atelier

Stitch가 제공한 노트 앱 디자인 시스템을 정리한 문서다. **모든 스타일·UI 작업은 이 문서를 먼저 읽고 따른다.**

## 1. Creative North Star: The Curated Archive

고급 디지털 아틀리에의 철학을 따른다. Notion의 실용성에서 출발하되 **Soft Minimalism**으로 나아간다. 각 "Today I Learned"(TIL) 노트를 데이터가 아니라 개인 박물관의 소장품처럼 다룬다.

- **Intentional Asymmetry**와 **Tonal Depth**로 흔한 SaaS 느낌을 벗어난다.
- 콘텐츠를 테두리 상자에 가두지 않는다. 정제된 중립 색 레이어 위에 띄워서 타이포그래피가 숨 쉬게 한다.
- UI는 배움의 "조용한 순간"을 방해하지 않는다.

## 2. 핵심 원칙 요약

1. **No-Line**: 구획을 나누는 1px 실선은 금지한다. 경계는 배경색 차이로만 만든다.
2. **Surface 계층**: `surface` → `surface_container_*` 단계를 종이처럼 겹쳐 깊이를 만든다.
3. **Typography 중심**: Inter 하나로 크기와 굵기만 조절해 위계를 세운다. 아이콘은 기능이 분명할 때만 쓴다.
4. **Soft Lift**: 기본 그림자 대신 톤 레이어링을 쓴다. 떠 있는 요소에만 넓고 옅은 Ambient Shadow를 쓴다.
5. **절제된 강조색**: `tertiary`(#0053dc)는 의도가 담긴 액션에만 쓴다.

## 3. 문서 구성

| 문서                                         | 내용                                                   |
| -------------------------------------------- | ------------------------------------------------------ |
| [tokens.md](./tokens.md)                     | 색·타이포·간격·radius·그림자 토큰 값                   |
| [components.md](./components.md)             | 버튼, 카드/리스트, 입력, Knowledge Token(태그 칩) 규격 |
| [do-and-dont.md](./do-and-dont.md)           | **Do / Don't** 규칙과 Good/Bad 예시                    |
| [tailwind-mapping.md](./tailwind-mapping.md) | 토큰 → Tailwind `@theme` 매핑 제안, 현행 코드와의 차이 |

## 4. 사용 규칙

- 스타일 작업 전에 이 README와 [do-and-dont.md](./do-and-dont.md)를 읽는다.
- 토큰 값(hex, rem, 불투명도)은 원문 그대로 유지한다. 원문에 없는 값은 "미정의"로 표시했으며, 임의로 만들지 않고 사용자에게 확인한다.
- 이 문서와 현행 코드가 충돌하면 [tailwind-mapping.md](./tailwind-mapping.md)의 차이 표를 먼저 확인하고, 해소 방법이 정해지지 않은 항목은 임의로 판단하지 않는다.
- 토큰명(`surface_container_low` 등)은 원문 영어를 유지한다.
