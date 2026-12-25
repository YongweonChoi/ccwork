---
name: mermaid-diagram
description: src/ 코드를 분석해 프로젝트 아키텍처(모듈 의존성, 컴포넌트 트리, 상태 흐름, 동작 시퀀스, 데이터 모델)를 Mermaid 다이어그램이 담긴 단일 HTML 페이지(docs/architecture/index.html)로 생성/갱신한다. "아키텍처 시각화", "의존성 다이어그램", "구조도 그려줘", "mermaid" 요청이나 구조가 바뀐 뒤 문서를 갱신할 때 사용한다.
---

# mermaid-diagram

`src/`를 분석해 Mermaid 다이어그램을 담은 **단일 HTML 파일**을 `docs/architecture/index.html`로 저장한다. 브라우저에서 열어 확인하는 용도이며, 다이어그램 소스는 README/GitHub 문서에 그대로 붙여 쓸 수 있어야 한다. 기존 결과물(`docs/architecture/index.html`)이 있으면 처음부터 만들지 말고 **그 파일을 읽어 갱신**한다.

## 우선순위

1. **컴포넌트/모듈 간 의존성 관계** (가장 중요)
2. **상태의 흐름** (상태 소유 위치, 데이터 ↓ / 이벤트 ↑)
3. 그 밖의 보조 다이어그램 (시퀀스, 모드 전환, 파생 상태, 데이터 모델)

## 절차

### 1. 코드 분석 (추정하지 말고 코드에서 추출)

- `Glob`으로 `src/**/*`를 나열하고, 각 파일을 읽어 역할과 export를 파악한다.
- 의존성은 `Grep`으로 실제 import 문을 뽑는다.
  - 패턴: `^import .* from '(\./|\.\./)[^']+'|^import '\./` (경로: `src/`)
  - 외부 패키지(react 등)는 제외하고, 프로젝트 내부 import만 간선으로 그린다.
  - CSS side-effect import(`import './index.css'`)는 점선으로 구분한다.
- 상태 위치는 `useState`/`createContext`/`useContext` 호출을 읽어 소유 컴포넌트별로 정리한다.
- props/콜백 흐름은 부모가 자식에게 넘기는 props(데이터 ↓)와 `onXxx` 콜백(이벤트 ↑)으로 구분한다.
- HTTP 호출은 `api/` 레이어의 `fetch` 대상(엔드포인트, 메서드)을 확인한다.

### 2. 다이어그램 구성

| 순서 | 내용 | Mermaid 종류 | 비고 |
|---|---|---|---|
| 1 | 모듈 의존성(import) | `flowchart TB` | 계층별 `subgraph` + 색상 `classDef`, 간선 라벨에 import하는 심볼 표기. **세로(TB) 배치**가 가로(LR)보다 글자가 커서 읽기 좋다 |
| 2 | 컴포넌트 트리 + 상태 위치 | `flowchart TB` | 노드 안에 `useState`/props를 함께 표기, 슬롯(props로 주입)은 간선 라벨로 구분 |
| 3 | 상태 흐름 | `flowchart TB` | 실선 = 데이터 하향(Context/props), 점선 = 이벤트 상향(콜백). 상태 소유자별 `subgraph` |
| 4 | 동작별 시퀀스 | `sequenceDiagram` | 초기 로딩 / 선택 / 저장 / 삭제 등 주요 사용자 동작, `alt`로 성공/실패 분기 |
| 5 | 모드 전환 | `stateDiagram-v2` | 상태 조합으로 결정되는 화면 모드가 있을 때만 |
| 6 | 파생 상태 | `flowchart LR` | 필터 등 state 하나에서 파생값이 이어질 때만 |
| 7 | 데이터 모델 | `classDiagram` | `types/` 파일 |

- 해당 사항이 없는 다이어그램(예: 필터가 없는 프로젝트의 6번)은 만들지 않는다. 프로젝트에 맞게 추가/삭제한다.
- 색상 규칙(계층별): 진입점 `#e0e7ff`, components `#dcfce7`, context `#fef9c3`, api `#ffe4e6`, types `#f3e8ff`, 외부(런타임) 점선 회색 `#f1f5f9`, 로컬 상태 `#ecfeff`. 범례를 페이지에 함께 표시한다.
- 페이지 하단에 **파일 목록 표**(파일 / 계층 / 역할 / 주요 export / 내부 import)를 넣어 `src/`의 모든 파일을 빠짐없이 나열한다.
- 각 다이어그램 아래에 "Mermaid 소스 보기" `<details>`를 둔다.

### 3. HTML 작성 규칙

- 출력 경로: `docs/architecture/index.html` (디렉토리가 없으면 `mkdir -p`).
- Mermaid는 CDN ESM으로 로드한다(인터넷 필요 — 페이지 footer에 명시).
  ```html
  <script type="module">
    import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@13/dist/mermaid.esm.min.mjs';
  </script>
  ```
  버전을 바꾸기 전에 최신 문서(Context7 등)로 CDN 경로와 API를 확인한다.
- **다이어그램 소스는 `<pre class="mermaid">`가 아니라 JS 객체의 템플릿 리터럴에 둔다.** HTML로 파싱되면서 `<br/>`나 `<`, `>`가 깨지는 문제를 피하기 위해서다. 각 컨테이너는 `<div class="diagram" data-diagram="키">`로 두고, 스크립트가 `await mermaid.render('mmd-키', 소스)`로 SVG를 만들어 삽입한다. 렌더 실패는 `try/catch`로 잡아 해당 컨테이너에 에러 메시지를 표시하고 `console.error`도 남긴다.
  ```js
  mermaid.initialize({ startOnLoad: false, theme: 'default', securityLevel: 'loose',
    fontFamily: "system-ui, 'Malgun Gothic', sans-serif",
    sequence: { mirrorActors: false, wrap: true } });
  for (const el of document.querySelectorAll('[data-diagram]')) {
    const source = diagrams[el.dataset.diagram];
    const { svg } = await mermaid.render(`mmd-${el.dataset.diagram}`, source);
    el.innerHTML = svg;
  }
  ```
- 다이어그램 소스 안에 백틱(`` ` ``)이나 `${`를 쓰지 않는다. (공통 `classDef` 문자열을 `${classDefs}`로 끼워 넣는 것만 의도적으로 허용)
- 페이지 구성: 제목/기준 날짜 헤더 → 상단 sticky 앵커 네비게이션 → 섹션(번호, 설명, 다이어그램, 보충 설명) → 파일 표 → footer. 한국어로 작성하고, 핵심 섹션에는 "핵심" 배지를 붙인다. 스타일은 외부 CSS 없이 `<style>` 하나로 인라인한다.
- `.diagram`은 `overflow: auto`로 두어 넓은 다이어그램이 잘리지 않게 한다.

### 4. Mermaid 문법 주의사항

- 노드 라벨은 항상 `["..."]`로 감싼다. 줄바꿈은 `<br/>`.
- **시퀀스 다이어그램 메시지에 `;`와 `#`를 쓰지 않는다**(문장 구분자/주석으로 해석됨). `PATCH /notes/:id`처럼 경로 표기는 괜찮다.
- 간선 라벨: 실선 `A -- "라벨" --> B`, 점선 `A -. "라벨" .-> B`. 라벨 안에 `|`, 대괄호를 피한다.
- 클래스 지정은 노드 정의에 `:::클래스명`을 붙인다. `classDef`의 `stroke-dasharray`는 `4 3`처럼 공백 구분.
- `stateDiagram-v2`는 `state "표시 이름<br/>설명" as Id`를 **전이보다 먼저** 선언한다.
- 자기 전이(`A --> A`)의 라벨이 길면 SVG 경계에서 잘린다. 짧게 쓴다.
- 서브그래프 id는 예약어나 노드 id와 겹치지 않게 한다.

### 5. 검증 (렌더링 확인까지 해야 완료)

1. Chrome 확장은 `file://`을 열 수 없으므로 임시 정적 서버로 연다: `python -m http.server 8765 --directory docs` (백그라운드 실행), 주소는 `http://localhost:8765/architecture/index.html`.
2. 렌더링 대기(CDN 로딩 + 다이어그램 수에 따라 5~10초) 후 JS로 확인한다.
   ```js
   JSON.stringify({ svgs: document.querySelectorAll('.diagram svg').length,
     errors: [...document.querySelectorAll('.diagram .error')].map(e => e.textContent.slice(0, 300)),
     loading: document.querySelectorAll('.loading').length })
   ```
   `svgs`가 다이어그램 수와 같고 `errors`가 비어 있어야 한다.
3. 핵심 다이어그램(의존성, 상태 흐름)은 스크린샷/zoom으로 글자와 라벨이 잘리지 않는지 눈으로 확인한다.
4. 수정 후 재확인할 때는 브라우저 캐시 때문에 이전 버전이 보일 수 있으므로 `?v=2` 같은 쿼리를 붙여 다시 연다.
5. 확인이 끝나면 **임시 서버 프로세스를 종료**한다(포트 8765).

### 6. 마무리

- 코드 분석으로 확인한 구조상의 사실(순환 의존성 유무, 말단 컴포넌트, 레이어 위반 등)을 사용자에게 요약해서 알려준다.
- 생성물은 코드의 **스냅샷**이라 구조 변경 시 갱신이 필요하다는 점을 알린다.
- 커밋/푸시는 사용자가 요청할 때만 한다.
