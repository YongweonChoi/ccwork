# 카드와 리스트

- **구분선 금지**: 목록 항목을 선으로 나누지 않는다. 간격 `spacing.4`(1.4rem)를 표준으로 쓴다.
- **Hover**: 배경을 `surface` → `surface_container_low`(#f1f4f6)로 바꾼다. 목록이 이미 `low` 배경(사이드바) 위에 있으면 `surface`로 올려 대비를 만든다.
- **Selected**(사이드바): `surface_container_highest`(#dbe4e7).
- 최우선 카드: `surface_container_lowest`(#ffffff)를 `surface_container`(#eaeff1) 위에 올려 "떠 있는 종이" 효과를 낸다. 그림자는 쓰지 않는다.

## 구현 현황

- NoteItem: 기본 투명, hover `bg-surface`, 선택 `bg-surface-container-highest`. 테두리·그림자 없음.
- 선택된 항목 안의 태그 칩은 배경이 칩과 같아지므로 `surface_container_lowest`를 쓴다(원문에 없는 예외).
- 항목 간격은 아직 `space-y-2`(1.4rem 미적용, [spacing.md](../foundations/spacing.md) 참조).

관련 규칙: D3, D6, D9, N5, N8 ([do](../rules/do.md), [dont](../rules/dont.md))
