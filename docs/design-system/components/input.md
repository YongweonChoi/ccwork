# 입력 필드

- 배경 `surface_container_lowest`(#ffffff).
- 기본 상태: 1px **Ghost Border**(`outline_variant` 15%).
- 포커스: 1px `tertiary`(#0053dc) 테두리로 전환한다. **포커스일 때만** 전환한다(N9).
- 라벨: 항상 `label-md`를 입력 **위**에 두고 `spacing.1` 간격을 둔다.

## 구현 현황

- 태그 입력(칩 입력): 칩과 입력창을 감싼 래퍼에 `ghost-border focus-within:border-tertiary bg-surface-container-lowest rounded-md`를 둔다(내부 `input`은 테두리 없음, 포커스 전환은 래퍼 기준). 라벨은 `<label className="section-label block mb-1">`.
- 제목·본문은 카드 안에서 테두리 없이 쓰는 인라인 입력이다(`border-none outline-none`). 원문에 이 형태의 규정은 없다.

관련 규칙: D8, D10, N9 ([do](../rules/do.md), [dont](../rules/dont.md))
