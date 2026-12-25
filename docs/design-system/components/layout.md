# 레이아웃 요소

- **사이드바**: 배경 `surface_container_low`(#f1f4f6)를 `background`(#f8f9fa) 옆에 직접 붙인다. 테두리로 구분하지 않는다(N4).
- **헤더**: `surface_container_lowest` 배경, 테두리·그림자 없음.
- **플로팅 요소**(모달, 드롭다운, hover breadcrumb): Glassmorphism(80% + blur 12px)과 Ambient Shadow를 쓴다([elevation.md](../foundations/elevation.md)).
- **여백**: 확신이 없으면 여백을 늘린다. 큰 블록 사이는 `spacing.10`(3.5rem).
- **반응형**: 모바일 우선(`sm:/md:`로 확장). `Layout`은 `h-screen flex flex-col` + `flex-1 min-h-0` 구조를 유지하고 `calc(100vh - Npx)` 같은 매직넘버는 쓰지 않는다(프로젝트 규칙).

## 구현 현황

Layout.tsx는 위 규칙대로 적용됐다. 헤더의 `📝` 이모지와 로고 폰트는 N6/타이포 원칙과 충돌하며 미결이다([open-questions.md](../open-questions.md)).

관련 규칙: D1, D2, D7, N4, N6 ([do](../rules/do.md), [dont](../rules/dont.md))
