# 깊이 (Elevation)

| 방식               | 규칙                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Layering Principle | 일반 카드는 그림자 없이 `surface_container_lowest`(#ffffff) 카드를 `surface_container`(#eaeff1) 위에 올린다          |
| Ambient Shadow     | 떠 있는 요소(예: "New Post" 팝오버)에만. blur **24px–40px**, `on_surface`(#2b3437)의 **6%**, 강조색을 살짝 섞어 틴트 |
| Ghost Border       | 접근성 때문에 비슷한 배경 위에서 경계가 필요할 때만. `outline_variant` **15%** 불투명도, 1px                         |
| Glassmorphism      | 모달·드롭다운·떠 있는 breadcrumb. `surface`(#f8f9fa) **80%** 불투명도 + `backdrop-filter: blur(12px)`                |

## 구현 현황

| 방식               | 상태                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------- |
| Layering Principle | 적용됨(에디터 패널 `bg-surface-container-lowest`)                                     |
| Ghost Border       | `ghost-border` 유틸리티(포커스 시 `tertiary` 테두리 포함)                             |
| Ambient Shadow     | 미구현. 쓸 곳(팝오버 등)이 생길 때 `--shadow-ambient` 추가. offset·틴트 비율은 미정의 |
| Glassmorphism      | 미구현. 모달 등이 생길 때 `glass` 유틸리티 추가                                       |

기본(default) 그림자와 옛 `shadow-header/panel/item-*` 토큰은 삭제했다. 쓰지 않는다(N2).

관련 규칙: D7, D9, D10, N2, N8 ([do](../rules/do.md), [dont](../rules/dont.md))
