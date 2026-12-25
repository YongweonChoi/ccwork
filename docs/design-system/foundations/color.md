# 색상

값은 Stitch 원문 그대로다. 구현 정본은 `src/index.css`의 `@theme`이다.

## Surface 계층

| 토큰                        | 값        | 용도                                                    |
| --------------------------- | --------- | ------------------------------------------------------- |
| `background` / `surface`    | `#f8f9fa` | 기본 캔버스                                             |
| `surface_container_low`     | `#f1f4f6` | 사이드바, 내비게이션 배경                               |
| `surface_container`         | `#eaeff1` | 카드가 올라가는 섹션 배경                               |
| `surface_container_high`    | `#e2e9ec` | Secondary 버튼 배경                                     |
| `surface_container_highest` | `#dbe4e7` | 사이드바 "선택됨", Knowledge Token 배경                 |
| `surface_container_lowest`  | `#ffffff` | 최우선 카드, 작업 영역, 입력 필드 ("떠 있는 종이" 효과) |

## 텍스트

| 토큰                 | 값        | 용도                                        |
| -------------------- | --------- | ------------------------------------------- |
| `on_surface`         | `#2b3437` | 중요 강조 텍스트. 순수 검정(`#000000`) 대체 |
| `on_surface_variant` | `#586064` | 장문 본문(눈의 피로 감소), 태그 칩 텍스트   |

## 강조색 (tertiary)

| 토큰                 | 값        | 용도                                            |
| -------------------- | --------- | ----------------------------------------------- |
| `tertiary`           | `#0053dc` | 유일한 강조색. Ghost 버튼 텍스트, 포커스 테두리 |
| `tertiary_container` | `#3e76fe` | Primary 버튼 그라데이션의 끝 색                 |
| `on_tertiary`        | `#faf8ff` | Primary 버튼 텍스트                             |

## 외곽선

| 토큰              | 값        | 용도                                                      |
| ----------------- | --------- | --------------------------------------------------------- |
| `outline_variant` | `#abb3b7` | **Ghost Border** 전용. 반드시 **15% 불투명도**로 사용한다 |

## 미정의

원문에 없다. 임의로 정하지 않고 [open-questions.md](../open-questions.md)를 확인한다: destructive 색, 성공/경고 색, 다크 모드, disabled 상태 색.

관련 규칙: D4, D5, N1, N7, N11 ([do](../rules/do.md), [dont](../rules/dont.md))
