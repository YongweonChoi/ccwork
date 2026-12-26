// PostToolUse(Edit|Write) hook: src/**/*.tsx 편집 직후 디자인 시스템 금지 패턴을 검사한다.
// 위반이 있으면 stderr에 규칙 ID와 함께 출력하고 exit 2 로 Claude에게 피드백한다.
// 규칙 정의: docs/design-system/rules/dont.md (N 규칙), rules/do.md (D12: 입력 요소 접근성 이름)
import { readFileSync, existsSync } from 'node:fs';

// [규칙 ID, 패턴, 메시지]
const RULES = [
  [
    'N1',
    /(?<![\w-])text-black(?![\w-])|#000(?:000)?(?![\w])/,
    '순수 검정 금지 → text-on-surface 사용',
  ],
  [
    'N2',
    /(?<![\w-])shadow(?:-(?:sm|md|lg|xl|2xl|inner))?(?![\w-])/,
    '기본 그림자 금지 → 톤 레이어링(배경색 차이) 사용',
  ],
  [
    'N3',
    /(?<![\w-])(?:[a-z0-9]+:)*(?:border-[btlrxy]|h-px)(?![\w-])/,
    '구획용 실선 금지 → 배경색 차이/간격 사용 (border-none, ghost-border는 허용)',
  ],
  [
    'N10',
    /(?<![\w\[])[a-z][a-z0-9-]*-\[[^\]\s]+\]|style=\{\{/,
    '임의값/인라인 style 금지 → @theme 토큰을 먼저 추가',
  ],
  [
    'N12',
    /(?<![\w-])(?:[a-z0-9]+:)*(?:(?:bg|text|border|ring|from|to|via|fill|stroke|divide|outline)-(?:card|foreground|muted(?:-foreground)?|background|border)|shadow-(?:header|panel|item-hover|item-selected))(?![\w-])/,
    '삭제된 옛 토큰 → docs/design-system/tailwind-mapping.md의 대체 표 참조',
  ],
];

function readStdin() {
  try {
    return readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

let filePath = '';
try {
  const input = JSON.parse(readStdin() || '{}');
  filePath = (input.tool_input && input.tool_input.file_path) || '';
} catch {
  process.exit(0); // 입력을 해석할 수 없으면 조용히 통과(비차단)
}

const normalized = filePath.replace(/\\/g, '/');
if (!/\/src\/.*\.tsx$/.test(normalized) || !existsSync(filePath)) {
  process.exit(0);
}

const source = readFileSync(filePath, 'utf8');
const violations = [];

// 줄 단위 검사 (N 규칙)
source.split(/\r?\n/).forEach((line, index) => {
  for (const [id, pattern, message] of RULES) {
    if (pattern.test(line)) {
      violations.push(`[${id}] ${normalized}:${index + 1} — ${message}`);
    }
  }
});

// D12: 모든 input/textarea/select에는 접근 가능한 이름(aria-label)이 있어야 한다.
// JSX 속성 안에 `=>` 등 `>`가 올 수 있어, 중괄호 깊이와 따옴표를 추적해 태그 끝을 찾는다.
function findFormControlTags(text) {
  const tags = [];
  const opener = /<(input|textarea|select)(?=[\s/>])/g;
  let match;
  while ((match = opener.exec(text)) !== null) {
    let depth = 0;
    let quote = '';
    let end = -1;
    for (let i = match.index + match[0].length; i < text.length; i += 1) {
      const ch = text[i];
      if (quote) {
        if (ch === quote) quote = '';
      } else if (depth === 0 && (ch === '"' || ch === "'")) {
        quote = ch;
      } else if (ch === '{') {
        depth += 1;
      } else if (ch === '}') {
        depth -= 1;
      } else if (ch === '>' && depth === 0) {
        end = i;
        break;
      }
    }
    if (end === -1) continue;
    tags.push({ name: match[1], index: match.index, text: text.slice(match.index, end + 1) });
  }
  return tags;
}

for (const tag of findFormControlTags(source)) {
  const hasName = /\baria-label(?:ledby)?\s*=/.test(tag.text);
  const hasSpread = /\{\s*\.\.\./.test(tag.text); // props 전개는 정적으로 판단할 수 없어 통과
  const isHidden = /\btype\s*=\s*["']hidden["']/.test(tag.text);
  // <label htmlFor="x">와 id="x"로 연결된 경우도 접근 가능한 이름으로 인정한다
  const idMatch = tag.text.match(/\bid\s*=\s*["']([^"']+)["']/);
  const hasLabelFor = idMatch !== null && source.includes(`htmlFor="${idMatch[1]}"`);
  if (hasName || hasSpread || isHidden || hasLabelFor) continue;
  const line = source.slice(0, tag.index).split(/\r?\n/).length;
  violations.push(
    `[D12] ${normalized}:${line} — <${tag.name}>에 aria-label이 없다 → aria-label="…" 추가 ` +
      '(aria-labelledby, 또는 id + <label htmlFor>도 허용)',
  );
}

if (violations.length > 0) {
  console.error(
    `디자인 시스템 위반 ${violations.length}건 (규칙: docs/design-system/rules/do.md, dont.md)\n` +
      violations.join('\n'),
  );
  process.exit(2);
}
process.exit(0);
