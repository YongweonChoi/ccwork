# 타이포그래피

폰트는 **Inter** 단독이 원칙이다. 크기와 굵기로 위계를 만든다. 한국어 UI이므로 Inter에 없는 한글은 Pretendard가 폴백으로 담당한다(`--font-sans: 'Inter', 'Pretendard Variable', ...`).

| 토큰          | 크기      | 규칙                                            | 용도                  |
| ------------- | --------- | ----------------------------------------------- | --------------------- |
| `display-lg`  | `3.5rem`  | letter-spacing `-0.02em`                        | 랜딩 순간 전용        |
| `headline-md` | `1.75rem` | line-height `1.4`                               | TIL 노트 제목         |
| `body-lg`     | `1rem`    | 기본 `on_surface_variant`, 강조 시 `on_surface` | 본문(주력)            |
| `label-md`    | `0.75rem` | **uppercase**, letter-spacing `+0.05em`         | 메타데이터, 입력 라벨 |

## 구현 현황

| 토큰          | Tailwind                                     |
| ------------- | -------------------------------------------- |
| `headline-md` | `text-headline-md` (`@theme`에 정의)         |
| `label-md`    | `section-label` 유틸리티                     |
| `display-lg`  | 미구현(랜딩 화면이 없어 필요할 때 추가)      |
| `body-lg`     | `text-base` + `text-on-surface-variant` 조합 |

## 미정의 / 확인 필요

- 로고 폰트 Boogaloo(`font-display`)는 Inter 단독 원칙과 충돌한다. [open-questions.md](../open-questions.md) 참조.

관련 규칙: D5, D8, N1 ([do](../rules/do.md), [dont](../rules/dont.md))
