# Do / Don't

스타일 작업 시 반드시 지킨다. 예시의 클래스명은 [tailwind-mapping.md](./tailwind-mapping.md)에서 제안하는 토큰을 가정한다(토큰 추가 전에는 개념 설명용이다).

## Do

| #   | 규칙                                                                     | 이유                                        |
| --- | ------------------------------------------------------------------------ | ------------------------------------------- |
| D1  | 여백을 구조 요소로 쓴다. 확신이 없으면 margin을 늘린다                   | 타이포가 숨 쉬는 "Atmospheric" 품질 유지    |
| D2  | 영역 구분은 배경색 차이로 한다(`surface` ↔ `surface_container_low`)      | No-Line 규칙. 경계가 "보이지 않고 느껴진다" |
| D3  | 사이드바의 "선택됨" 상태에 `surface_container_highest`를 쓴다            | 선택 상태를 색 단계로만 표현                |
| D4  | 강조색 `tertiary`는 의도가 담긴 액션(Primary 버튼, 포커스)에만 쓴다      | 단일 강조색이 희소할수록 의미가 선명        |
| D5  | 장문 본문은 `on_surface_variant`, 핵심 강조는 `on_surface`를 쓴다        | 눈의 피로 감소와 위계                       |
| D6  | 목록 항목 사이는 `spacing.4`(1.4rem) 간격으로 구분한다                   | Divider Prohibition                         |
| D7  | 떠 있는 요소는 Glassmorphism(`surface` 80% + blur 12px)을 쓴다           | 레이어 위에 떠 있는 느낌                    |
| D8  | 라벨은 `label-md` 대문자 + `+0.05em` 자간으로 입력 위에 둔다             | 기능 메타데이터와 서술 콘텐츠를 구분        |
| D9  | 일반 카드는 `surface_container_lowest`를 `surface_container` 위에 올린다 | 그림자 없이 톤 레이어링으로 "soft lift"     |
| D10 | 경계가 꼭 필요하면 Ghost Border(`outline_variant` 15%)를 쓴다            | 접근성을 지키면서 선은 "암시"에 그친다      |
| D11 | 새 값이 필요하면 `src/index.css`의 `@theme`에 토큰을 먼저 추가한다       | 프로젝트 규칙: 임의값 금지                  |

### Good 예시

```tsx
// 사이드바: 테두리 없이 배경색 차이로 구분
<aside className="bg-surface-container-low">

// 목록 항목: 선 없이 간격으로 구분, hover는 배경 전환
<li className="mb-rhythm hover:bg-surface-container-low">

// 입력: Ghost Border → 포커스 시 tertiary
<input className="bg-surface-container-lowest ghost-border focus:border-tertiary" />

// 태그 칩(Knowledge Token)
<span className="rounded-full bg-surface-container-highest text-on-surface-variant">
```

## Don't

| #   | 규칙                                                                                     | 이유                                              |
| --- | ---------------------------------------------------------------------------------------- | ------------------------------------------------- |
| N1  | 순수 검정(`#000000`)을 텍스트에 쓰지 않는다. `on_surface`(#2b3437)를 쓴다                | 부드럽고 고급스러운 톤 유지                       |
| N2  | 기본(default) 그림자를 쓰지 않는다                                                       | "설계된" 느낌이 아니라 "엔지니어링된" 느낌이 된다 |
| N3  | 섹션 구분에 1px 실선 테두리를 쓰지 않는다                                                | No-Line 규칙                                      |
| N4  | 사이드바를 테두리로 분리하지 않는다. 색 이동(`surface_container_low` → `surface`)을 쓴다 | 경계는 느껴지되 보이지 않아야 한다                |
| N5  | 목록 항목 사이에 구분선을 넣지 않는다                                                    | Divider Prohibition                               |
| N6  | 기능적 의미가 즉시 전달되지 않는 아이콘을 쓰지 않는다                                    | 이 시스템은 타이포그래피 중심이다                 |
| N7  | `tertiary`를 장식이나 남발용으로 쓰지 않는다                                             | 강조색은 희소해야 한다                            |
| N8  | Ambient Shadow를 일반 카드에 쓰지 않는다                                                 | 일반 카드는 톤 레이어링으로 해결한다              |
| N9  | 입력 필드의 기본 상태에 `tertiary` 테두리를 쓰지 않는다                                  | 포커스 때만 전환한다                              |
| N10 | `shadow-[...]`, `text-[10px]`, 인라인 `style` 같은 임의값을 쓰지 않는다                  | 프로젝트 규칙(CLAUDE.md): `@theme` 토큰만 사용    |
| N11 | 원문에 없는 값(destructive 색, disabled 색 등)을 임의로 만들지 않는다                    | 사용자에게 확인 후 토큰으로 추가                  |

### Bad 예시

```tsx
// ❌ 순수 검정 텍스트, 기본 그림자, 구획용 실선
<div className="text-black shadow-md border-b border-gray-200">

// ❌ 목록 구분선
<li className="border-b border-border">

// ❌ 사이드바 테두리
<aside className="md:border-r border-border">

// ❌ 임의값
<span className="text-[10px] shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
```

## 현행 코드의 위반 사례 (후속 정리 대상)

현재 `src/`는 아직 이 규칙을 따르지 않는다(예: `border-border`, `h-px bg-border`, `bg-foreground` 버튼). 어떻게 옮길지는 [tailwind-mapping.md](./tailwind-mapping.md)의 적용 순서를 따른다.
