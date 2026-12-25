# Don't

스타일 작업 시 하지 않는다. 규칙 ID(N1…)는 `.claude/hooks/check-design.mjs`의 메시지와 일치시킨다.

| ID  | 규칙                                                                                                                                              | 이유                                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| N1  | 순수 검정(`#000000`, `text-black`)을 텍스트에 쓰지 않는다. `on_surface`(#2b3437)를 쓴다                                                           | 부드럽고 고급스러운 톤 유지                                        |
| N2  | 기본(default) 그림자(`shadow-sm/md/lg…`)를 쓰지 않는다                                                                                            | "설계된" 느낌이 아니라 "엔지니어링된" 느낌이 된다                  |
| N3  | 섹션 구분에 1px 실선 테두리(`border-b/t/r/l`, `h-px bg-*`)를 쓰지 않는다                                                                          | No-Line 규칙                                                       |
| N4  | 사이드바를 테두리로 분리하지 않는다. 색 이동(`surface_container_low` → `surface`)을 쓴다                                                          | 경계는 느껴지되 보이지 않아야 한다                                 |
| N5  | 목록 항목 사이에 구분선을 넣지 않는다                                                                                                             | Divider Prohibition                                                |
| N6  | 기능적 의미가 즉시 전달되지 않는 아이콘/이모지를 쓰지 않는다                                                                                      | 이 시스템은 타이포그래피 중심이다                                  |
| N7  | `tertiary`를 장식이나 남발용으로 쓰지 않는다                                                                                                      | 강조색은 희소해야 한다                                             |
| N8  | Ambient Shadow를 일반 카드에 쓰지 않는다                                                                                                          | 일반 카드는 톤 레이어링으로 해결한다                               |
| N9  | 입력 필드의 기본 상태에 `tertiary` 테두리를 쓰지 않는다                                                                                           | 포커스 때만 전환한다                                               |
| N10 | `shadow-[...]`, `text-[10px]` 같은 임의값과 인라인 `style`을 쓰지 않는다                                                                          | 프로젝트 규칙: `@theme` 토큰만 사용                                |
| N11 | 원문에 없는 값(destructive 색, disabled 색 등)을 임의로 만들지 않는다                                                                             | 사용자에게 확인 후 토큰으로 추가                                   |
| N12 | 삭제된 옛 토큰(`bg-card`, `text-foreground`, `text-muted-foreground`, `bg-muted`, `border-border`, `shadow-header/panel/item-*` 등)을 쓰지 않는다 | 새 토큰으로 대체됨 ([tailwind-mapping.md](../tailwind-mapping.md)) |

## Bad 예시

```tsx
// ❌ N1·N2·N3: 순수 검정 텍스트, 기본 그림자, 구획용 실선
<div className="text-black shadow-md border-b border-gray-200">

// ❌ N5: 목록 구분선
<li className="border-b border-gray-200">

// ❌ N4: 사이드바 테두리
<aside className="md:border-r border-gray-200">

// ❌ N10: 임의값
<span className="text-[10px] shadow-[0_2px_8px_rgba(0,0,0,0.1)]">

// ❌ N12: 옛 토큰
<p className="text-muted-foreground bg-card">
```

예외: `border-none`과 `ghost-border`는 허용한다.
