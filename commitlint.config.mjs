// 커밋 메시지 규칙: `type: 한국어 설명` 형식
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // 프로젝트에서 사용하는 접두사만 허용
    'type-enum': [2, 'always', ['feat', 'fix', 'refactor', 'test', 'docs', 'chore']],
    // 한국어 제목은 대소문자 규칙을 적용하지 않음
    'subject-case': [0],
  },
};
