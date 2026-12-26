# 버튼

| 종류             | 배경                                              | 텍스트                  | 기타                                      |
| ---------------- | ------------------------------------------------- | ----------------------- | ----------------------------------------- |
| Primary          | `tertiary` → `tertiary_container` 선형 그라데이션 | `on_tertiary` (#faf8ff) | radius `md`(0.375rem). "보석 같은" 깊이감 |
| Secondary        | `surface_container_high` (#e2e9ec)                | `on_surface`            | 테두리 없음                               |
| Tertiary (Ghost) | 없음                                              | `tertiary` (#0053dc)    | hover 시 강조색 **2%** 불투명도 배경      |

## 구현 현황

| 종류      | 클래스                                                                                    | 사용처        |
| --------- | ----------------------------------------------------------------------------------------- | ------------- |
| Primary   | `btn-primary rounded-md` (유틸리티, 그라데이션 각도는 135deg 가정 — 원문 미정의)          | 새 노트, 저장 |
| Secondary | `bg-surface-container-high text-on-surface rounded-md hover:bg-surface-container-highest` | 취소          |
| Ghost     | 미구현(쓸 곳이 생길 때 추가). hover 배경은 `tertiary` 2%                                  | -             |

텍스트 버튼(삭제, 필터 초기화)은 `on-surface-variant`에서 hover 시 색만 바꾼다.

관련 규칙: D4, N7 ([do](../rules/do.md), [dont](../rules/dont.md))
