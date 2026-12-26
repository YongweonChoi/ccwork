# Tailwind 매핑과 구현 현황

디자인 토큰이 Tailwind v4 `@theme`(`src/index.css`)에 어떻게 구현되어 있는지 정리한다. **정본은 `src/index.css`이며**, 이 문서와 다르면 코드가 맞고 문서를 고친다.

## 1. 토큰 구현 현황

| 디자인 토큰                                     | `@theme` 토큰                                                                      | 클래스 예                  | 상태   |
| ----------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------- | ------ |
| `surface`                                       | `--color-surface`                                                                  | `bg-surface`               | 구현   |
| `surface_container_lowest/low/…`                | `--color-surface-container-{lowest,low,high,highest}`, `--color-surface-container` | `bg-surface-container-low` | 구현   |
| `on_surface`, `on_surface_variant`              | `--color-on-surface`, `--color-on-surface-variant`                                 | `text-on-surface`          | 구현   |
| `tertiary`, `tertiary_container`, `on_tertiary` | `--color-tertiary` 등                                                              | `bg-tertiary`              | 구현   |
| `outline_variant`                               | `--color-outline-variant`                                                          | `ghost-border`로만 사용    | 구현   |
| 간격 `spacing.4` / `spacing.10`                 | `--spacing-rhythm` / `--spacing-section`                                           | `mb-rhythm`, `mt-section`  | 구현   |
| `headline-md`                                   | `--text-headline-md`(+line-height)                                                 | `text-headline-md`         | 구현   |
| radius `md`                                     | `--radius-md`                                                                      | `rounded-md`               | 구현   |
| 폰트                                            | `--font-sans: Inter, Pretendard …`                                                 | (body 상속)                | 구현   |
| Ambient Shadow                                  | `--shadow-ambient`                                                                 | -                          | 미구현 |
| `display-lg`, `spacing.2`                       | -                                                                                  | -                          | 미구현 |

## 2. `@utility`

| 유틸리티        | 내용                                                                                      | 상태   |
| --------------- | ----------------------------------------------------------------------------------------- | ------ |
| `btn-primary`   | `tertiary` → `tertiary-container` 그라데이션(135deg 가정) + `on-tertiary` 텍스트          | 구현   |
| `ghost-border`  | `outline-variant` 15% 1px 테두리, 포커스 시 `tertiary`                                    | 구현   |
| `section-label` | `label-md`(0.75rem, 대문자, `tracking-wider`)                                             | 구현   |
| `tag-chip`      | 편집 화면 태그 칩: `surface-container-highest` 배경, `on-surface-variant`, `rounded-full` | 구현   |
| `glass`         | `surface` 80% 배경 + `backdrop-filter: blur(12px)`                                        | 미구현 |

## 3. 삭제된 옛 토큰 (사용 금지, N12)

| 옛 토큰                                        | 대체                                                                       |
| ---------------------------------------------- | -------------------------------------------------------------------------- |
| `background`                                   | `surface`                                                                  |
| `card`                                         | `surface-container-lowest`                                                 |
| `foreground`                                   | `on-surface`                                                               |
| `muted-foreground`                             | `on-surface-variant`                                                       |
| `muted`                                        | `surface-container-highest`(칩) / `surface-container-high`(Secondary 버튼) |
| `border`                                       | 사용 안 함(구획은 배경색 차이, 필요하면 `ghost-border`)                    |
| `shadow-header/panel/item-hover/item-selected` | 사용 안 함(톤 레이어링). 떠 있는 요소는 `--shadow-ambient`(추가 예정)      |

`destructive`는 원문 미정의 값이다. 글자색 대비(WCAG AA 4.5:1)를 위해 `hsl(0 84% 45%)`로 정했다([open-questions.md](./open-questions.md)).

## 4. 규칙

- `--spacing`(Tailwind 기본 간격 기준값)을 바꾸지 않는다. 바꾸면 모든 `p-*`, `gap-*`이 달라진다.
- 새 값이 필요하면 `@theme`에 토큰을 먼저 추가하고(D11) 이 문서의 구현 현황 표를 같이 갱신한다.
- 반복되는 클래스 묶음은 `@utility`로 정의한다. `clsx` 같은 클래스 유틸 라이브러리는 추가하지 않는다.
