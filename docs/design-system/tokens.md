# 디자인 토큰

값은 Stitch 원문 그대로다. 원문에 없는 항목은 "미정의"로 표시한다.

## 1. 색상

### 1.1 Surface 계층

| 토큰                        | 값        | 용도                                                    |
| --------------------------- | --------- | ------------------------------------------------------- |
| `background` / `surface`    | `#f8f9fa` | 기본 캔버스                                             |
| `surface_container_low`     | `#f1f4f6` | 사이드바, 내비게이션 배경, 목록 hover                   |
| `surface_container`         | `#eaeff1` | 카드가 올라가는 섹션 배경                               |
| `surface_container_high`    | `#e2e9ec` | Secondary 버튼 배경                                     |
| `surface_container_highest` | `#dbe4e7` | 사이드바 "선택됨" 상태, Knowledge Token 배경            |
| `surface_container_lowest`  | `#ffffff` | 최우선 카드, 작업 영역, 입력 필드 ("떠 있는 종이" 효과) |

### 1.2 텍스트

| 토큰                 | 값        | 용도                                        |
| -------------------- | --------- | ------------------------------------------- |
| `on_surface`         | `#2b3437` | 중요 강조 텍스트. 순수 검정(`#000000`) 대체 |
| `on_surface_variant` | `#586064` | 장문 본문(눈의 피로 감소), 태그 칩 텍스트   |

### 1.3 강조색 (tertiary)

| 토큰                 | 값        | 용도                                            |
| -------------------- | --------- | ----------------------------------------------- |
| `tertiary`           | `#0053dc` | 유일한 강조색. Ghost 버튼 텍스트, 포커스 테두리 |
| `tertiary_container` | `#3e76fe` | Primary 버튼 그라데이션의 끝 색                 |
| `on_tertiary`        | `#faf8ff` | Primary 버튼 텍스트                             |

### 1.4 외곽선

| 토큰              | 값        | 용도                                                      |
| ----------------- | --------- | --------------------------------------------------------- |
| `outline_variant` | `#abb3b7` | **Ghost Border** 전용. 반드시 **15% 불투명도**로 사용한다 |

### 1.5 미정의

원문에 없으므로 임의로 정하지 않는다: destructive(삭제) 색, 성공/경고 색, 다크 모드 값, disabled 상태 색.

## 2. 타이포그래피

폰트는 **Inter** 단독이다. 크기와 굵기로 위계를 만든다.

| 토큰          | 크기      | 규칙                                               | 용도                  |
| ------------- | --------- | -------------------------------------------------- | --------------------- |
| `display-lg`  | `3.5rem`  | letter-spacing `-0.02em`                           | 랜딩 순간 전용        |
| `headline-md` | `1.75rem` | line-height `1.4`                                  | TIL 노트 제목         |
| `body-lg`     | `1rem`    | 기본 색 `on_surface_variant`, 강조 시 `on_surface` | 본문(주력)            |
| `label-md`    | `0.75rem` | **uppercase**, letter-spacing `+0.05em`            | 메타데이터, 입력 라벨 |

## 3. 간격

격자는 **1.4rem(`spacing.4`) 리듬**을 따른다.

| 토큰         | 값       | 용도                                       |
| ------------ | -------- | ------------------------------------------ |
| `spacing.1`  | 미정의   | 입력 라벨과 입력 사이 간격(수치 원문 없음) |
| `spacing.2`  | `0.7rem` | 헤드라인 → 본문 수직 간격                  |
| `spacing.4`  | `1.4rem` | 목록 항목 사이 표준 간격                   |
| `spacing.10` | `3.5rem` | 큰 레이아웃 블록 사이 섹션 간격            |

원문의 스케일은 `spacing.N = 0.35rem × N`(`spacing.2`=0.7rem, `spacing.4`=1.4rem, `spacing.10`=3.5rem)과 일치한다. `spacing.1`은 이에 따르면 0.35rem으로 추정되나 원문에 명시가 없다.

## 4. Radius

| 토큰   | 값         | 용도               |
| ------ | ---------- | ------------------ |
| `md`   | `0.375rem` | 버튼               |
| `full` | 원형(pill) | Knowledge Token 칩 |

그 외 카드·입력 radius는 미정의다.

## 5. 깊이 (Elevation)

| 방식               | 규칙                                                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Layering Principle | 일반 카드는 그림자 없이 `surface_container_lowest`(#ffffff) 카드를 `surface_container`(#eaeff1) 위에 올린다                   |
| Ambient Shadow     | 떠 있는 요소(예: "New Post" 팝오버)에만. blur **24px–40px**, `on_surface`(#2b3437)의 **6%** 불투명도, 강조색을 살짝 섞어 틴트 |
| Ghost Border       | 접근성 때문에 비슷한 배경 위에서 경계가 필요할 때만. `outline_variant` 15% 불투명도, 1px                                      |
| Glassmorphism      | 모달·드롭다운·떠 있는 breadcrumb. `surface`(#f8f9fa) 80% 불투명도 + `backdrop-filter: blur(12px)`                             |

## 6. 그라데이션

Primary CTA는 `tertiary`(#0053dc) → `tertiary_container`(#3e76fe) 선형 그라데이션이다. 방향 각도는 원문에 없다(미정의).
