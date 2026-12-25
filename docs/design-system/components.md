# 컴포넌트 규격

토큰 값은 [tokens.md](./tokens.md)를 따른다.

## 1. 버튼

| 종류             | 배경                                              | 텍스트                  | 기타                                      |
| ---------------- | ------------------------------------------------- | ----------------------- | ----------------------------------------- |
| Primary          | `tertiary` → `tertiary_container` 선형 그라데이션 | `on_tertiary` (#faf8ff) | radius `md`(0.375rem). "보석 같은" 깊이감 |
| Secondary        | `surface_container_high` (#e2e9ec)                | `on_surface`            | 테두리 없음                               |
| Tertiary (Ghost) | 없음                                              | `tertiary` (#0053dc)    | hover 시 강조색 **2%** 불투명도 배경      |

## 2. 카드와 리스트

- **구분선 금지**: 목록 항목을 선으로 나누지 않는다. 간격 `spacing.4`(1.4rem)를 표준으로 쓴다.
- **Hover**: 배경을 `surface` → `surface_container_low`(#f1f4f6)로 바꾼다.
- **Selected**(사이드바): `surface_container_highest`(#dbe4e7)를 쓴다.
- 최우선 카드는 `surface_container_lowest`(#ffffff)를 `surface_container`(#eaeff1) 위에 올려 "떠 있는 종이" 효과를 낸다.

## 3. 입력 필드

- 배경 `surface_container_lowest`(#ffffff).
- 기본 상태: 1px **Ghost Border**(`outline_variant` 15%).
- 포커스: 1px `tertiary`(#0053dc) 테두리로 전환한다. 포커스일 때만이다.
- 라벨: 항상 `label-md`를 입력 **위**에 두고 `spacing.1` 간격을 둔다.

## 4. Knowledge Token (태그 칩)

주제 태그(예: `#javascript`, `#design`)에 쓰는 커스텀 칩이다.

- 배경 `surface_container_highest`(#dbe4e7)
- 텍스트 `on_surface_variant`(#586064)
- radius `full`
- 테두리 없음

## 5. 레이아웃 요소

- **사이드바**: 배경 `surface_container_low`(#f1f4f6)를 `background`(#f8f9fa) 옆에 직접 붙인다. 테두리로 구분하지 않는다.
- **플로팅 요소**(모달, 드롭다운, hover breadcrumb): Glassmorphism(80% + blur 12px)과 Ambient Shadow를 쓴다.
- **여백**: 확신이 없으면 여백을 늘린다. 큰 블록 사이는 `spacing.10`(3.5rem).
