# Do

스타일 작업 시 반드시 지킨다. 규칙 ID(D1…)는 hook·리뷰어·커밋 메시지에서 그대로 참조한다.

| ID  | 규칙                                                                                                                 | 이유                                                                       |
| --- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| D1  | 여백을 구조 요소로 쓴다. 확신이 없으면 margin을 늘린다                                                               | 타이포가 숨 쉬는 "Atmospheric" 품질 유지                                   |
| D2  | 영역 구분은 배경색 차이로 한다(`surface` ↔ `surface_container_low`)                                                  | No-Line 규칙. 경계가 "보이지 않고 느껴진다"                                |
| D3  | 사이드바의 "선택됨" 상태에 `surface_container_highest`를 쓴다                                                        | 선택 상태를 색 단계로만 표현                                               |
| D4  | 강조색 `tertiary`는 의도가 담긴 액션(Primary 버튼, 포커스)에만 쓴다                                                  | 단일 강조색이 희소할수록 의미가 선명                                       |
| D5  | 장문 본문은 `on_surface_variant`, 핵심 강조는 `on_surface`를 쓴다                                                    | 눈의 피로 감소와 위계                                                      |
| D6  | 목록 항목 사이는 `spacing.4`(1.4rem) 간격으로 구분한다                                                               | Divider Prohibition                                                        |
| D7  | 떠 있는 요소는 Glassmorphism(`surface` 80% + blur 12px)을 쓴다                                                       | 레이어 위에 떠 있는 느낌                                                   |
| D8  | 라벨은 `label-md` 대문자 + `+0.05em` 자간으로 입력 위에 둔다                                                         | 기능 메타데이터와 서술 콘텐츠를 구분                                       |
| D9  | 일반 카드는 `surface_container_lowest`를 `surface_container` 위에 올린다                                             | 그림자 없이 톤 레이어링으로 "soft lift"                                    |
| D10 | 경계가 꼭 필요하면 Ghost Border(`outline_variant` 15%)를 쓴다                                                        | 접근성을 지키면서 선은 "암시"에 그친다                                     |
| D11 | 새 값이 필요하면 `src/index.css`의 `@theme`에 토큰을 먼저 추가한다                                                   | 프로젝트 규칙: 임의값 금지                                                 |
| D12 | 모든 `input`/`textarea`/`select`에 `aria-label`을 둔다(`aria-labelledby`, 또는 `id` + `<label htmlFor>` 연결도 허용) | placeholder만으로는 스크린 리더가 이름을 읽지 못한다. hook이 자동 검사한다 |

## Good 예시

```tsx
// 사이드바: 테두리 없이 배경색 차이로 구분
<aside className="bg-surface-container-low">

// 목록 항목: 선 없이 간격으로 구분, hover는 배경 전환
<li className="mb-rhythm hover:bg-surface">

// 입력: Ghost Border → 포커스 시 tertiary (유틸리티에 포함)
<input className="ghost-border bg-surface-container-lowest rounded-md" />

// 태그 칩(Knowledge Token)
<span className="rounded-full bg-surface-container-highest text-on-surface-variant">
```
