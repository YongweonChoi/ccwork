# Tailwind 매핑과 적용 가이드

디자인 토큰을 Tailwind v4 `@theme`(`src/index.css`)로 옮기는 **제안**이다. 아직 코드에는 적용하지 않았다.

## 1. 현행 코드와의 차이

| 항목    | 디자인 시스템                      | 현행 코드                                          | 처리 방침                                                                                                        |
| ------- | ---------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 폰트    | Inter 단독                         | Pretendard Variable(`--font-sans`), Boogaloo(로고) | 한국어 UI이므로 `Inter, 'Pretendard Variable', system-ui` 폴백 체인 권장. 로고 폰트(Boogaloo)는 사용자 확인 필요 |
| 구획    | 1px border 금지                    | `border-border`, `h-px bg-border`, `border-t` 다수 | 배경색 차이/간격으로 교체                                                                                        |
| 배경    | `#f8f9fa` surface 계층             | `hsl(0 0% 94%)`                                    | surface 토큰으로 교체                                                                                            |
| 강조색  | `tertiary` 그라데이션 CTA          | `bg-foreground` 검정 버튼                          | Primary 버튼부터 교체                                                                                            |
| 그림자  | 24–40px blur, 6%, 강조색 틴트      | `shadow-header/panel/item-hover/item-selected`     | 일반 카드는 그림자 제거, 플로팅 요소만 Ambient                                                                   |
| 간격    | 1.4rem 리듬                        | Tailwind 기본(0.25rem 기반)                        | 전역 `--spacing`을 바꾸지 않고 별도 토큰 사용                                                                    |
| 태그 칩 | `surface_container_highest` + full | `bg-muted text-muted-foreground rounded-full`      | 색 토큰만 교체                                                                                                   |
| 임의값  | -                                  | 금지(CLAUDE.md)                                    | 새 값은 `@theme`에 먼저 추가                                                                                     |

## 2. `@theme` 토큰 제안

```css
@theme {
  --color-surface: #f8f9fa;
  --color-surface-container-low: #f1f4f6;
  --color-surface-container: #eaeff1;
  --color-surface-container-high: #e2e9ec;
  --color-surface-container-highest: #dbe4e7;
  --color-surface-container-lowest: #ffffff;

  --color-on-surface: #2b3437;
  --color-on-surface-variant: #586064;

  --color-tertiary: #0053dc;
  --color-tertiary-container: #3e76fe;
  --color-on-tertiary: #faf8ff;

  --color-outline-variant: #abb3b7;

  --font-sans: 'Inter', 'Pretendard Variable', system-ui, sans-serif;

  --radius-md: 0.375rem;
  --spacing-rhythm: 1.4rem; /* spacing.4 */
  --spacing-section: 3.5rem; /* spacing.10 */
}
```

주의:

- `--spacing`(Tailwind 기본 간격 기준값)을 바꾸면 모든 `p-*`, `gap-*`이 달라지므로 **바꾸지 않는다**. 대신 위처럼 이름 있는 토큰을 추가한다.
- Ambient Shadow는 기존 `--shadow-*`를 교체하는 새 토큰(예: `--shadow-ambient`)으로 정의한다. 원문 값은 blur 24–40px, `on_surface` 6%이며 정확한 offset과 틴트 비율은 원문에 없으므로 확정 시 사용자에게 확인한다.

## 3. 기존 토큰 → 새 토큰 대응

| 기존               | 새 토큰                                                                      |
| ------------------ | ---------------------------------------------------------------------------- |
| `background`       | `surface`                                                                    |
| `card`             | `surface-container-lowest`                                                   |
| `foreground`       | `on-surface`                                                                 |
| `muted-foreground` | `on-surface-variant`                                                         |
| `muted`            | `surface-container-highest` (칩) / `surface-container-high` (Secondary 버튼) |
| `border`           | 제거(Ghost Border는 `@utility`로 대체)                                       |
| `destructive`      | 원문 미정의 → 유지하고 사용자에게 확인                                       |

## 4. `@utility` 후보

CLAUDE.md의 "반복되는 클래스 묶음은 `@utility`" 규칙에 따른다.

| 유틸리티               | 내용                                                       |
| ---------------------- | ---------------------------------------------------------- |
| `ghost-border`         | `outline-variant` 15% 불투명도의 1px 테두리                |
| `glass`                | `surface` 80% 배경 + `backdrop-filter: blur(12px)`         |
| `btn-primary-gradient` | `tertiary` → `tertiary-container` 선형 그라데이션          |
| `section-label`        | (기존) `label-md` 규칙(대문자, `+0.05em`)에 맞춰 후속 조정 |

## 5. 적용 순서 (후속 작업)

1. `@theme`에 토큰과 `@utility` 추가(기존 토큰은 병행 유지).
2. Layout/사이드바: 테두리 제거, 배경색 차이로 분리.
3. NoteList/NoteItem: 구분선·그림자 제거, 간격 리듬, hover/selected 색.
4. NoteEditor: 입력 Ghost Border, 라벨 `label-md`.
5. 버튼: Primary 그라데이션, Secondary, Ghost.
6. 태그 칩: Knowledge Token 색 교체.
7. 기존 토큰 중 미사용분 정리.

각 단계는 기능 변경과 섞지 않고 별도 커밋으로 진행한다.
