# Knowledge Token (태그 칩)

주제 태그(예: `#javascript`, `#design`)에 쓰는 커스텀 칩이다.

- 배경 `surface_container_highest`(#dbe4e7)
- 텍스트 `on_surface_variant`(#586064)
- radius `full`
- 테두리 없음

## 구현 현황

| 위치                | 클래스                                                                                          |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| NoteItem 태그       | `bg-surface-container-highest text-on-surface-variant rounded-full`                             |
| NoteItem(선택 상태) | 배경만 `bg-surface-container-lowest`(선택 배경과 구분하기 위한 예외)                            |
| NoteList 필터 칩    | 기본은 위와 같음, hover `bg-surface-container-high`, **선택 시 `bg-tertiary text-on-tertiary`** |
| NoteEditor 입력 칩  | `tag-chip` 유틸리티(색은 NoteItem 태그와 동일, `text-xs`) + 삭제용 `×` 버튼(`aria-label`)       |

필터 칩의 선택 상태에 `tertiary`를 쓴 것은 "의도가 담긴 액션"이라는 해석이다. 과하다고 판단되면 [open-questions.md](../open-questions.md)의 항목을 바꾼다.

관련 규칙: D4, N7 ([do](../rules/do.md), [dont](../rules/dont.md))
