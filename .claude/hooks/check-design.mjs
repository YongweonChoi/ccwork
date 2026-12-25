// PostToolUse(Edit|Write) hook: src/**/*.tsx 편집 직후 디자인 시스템 금지 패턴을 검사한다.
// 위반이 있으면 stderr에 규칙 ID와 함께 출력하고 exit 2 로 Claude에게 피드백한다.
// 규칙 정의: docs/design-system/rules/dont.md
import { readFileSync, existsSync } from 'node:fs';

// [규칙 ID, 패턴, 메시지]
const RULES = [
  ['N1', /(?<![\w-])text-black(?![\w-])|#000(?:000)?(?![\w])/, '순수 검정 금지 → text-on-surface 사용'],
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

const violations = [];
readFileSync(filePath, 'utf8')
  .split(/\r?\n/)
  .forEach((line, index) => {
    for (const [id, pattern, message] of RULES) {
      if (pattern.test(line)) {
        violations.push(`[${id}] ${normalized}:${index + 1} — ${message}`);
      }
    }
  });

if (violations.length > 0) {
  console.error(
    `디자인 시스템 위반 ${violations.length}건 (규칙: docs/design-system/rules/dont.md)\n` +
      violations.join('\n'),
  );
  process.exit(2);
}
process.exit(0);
