// 태그 1개의 최대 길이 (trim 이후 기준)
export const MAX_TAG_LENGTH = 20;

export const DUPLICATE_TAG_MESSAGE = '이미 추가된 태그입니다';
export const TOO_LONG_TAG_MESSAGE = `태그는 ${MAX_TAG_LENGTH}자 이하로 입력해 주세요`;

export interface AddTagsResult {
  // 추가 결과 (추가한 순서 유지)
  tags: string[];
  // 규칙에 걸려 추가하지 않은 태그 (입력창에 남겨 다시 고칠 수 있게 한다)
  rejected: string[];
  // 거부 사유 중 첫 번째 안내 문구 (없으면 null)
  error: string | null;
}

// 입력값을 쉼표로 나눠 현재 태그 목록에 추가한다.
// 규칙: trim, 빈 값 무시, 대소문자 구분, 노트 내 중복 불허, 20자 초과 불허
export function addTags(current: string[], raw: string): AddTagsResult {
  const tags = [...current];
  const rejected: string[] = [];
  let error: string | null = null;

  for (const token of raw.split(',')) {
    const tag = token.trim();
    if (tag.length === 0) continue;

    if (tag.length > MAX_TAG_LENGTH) {
      rejected.push(tag);
      error ??= TOO_LONG_TAG_MESSAGE;
    } else if (tags.includes(tag)) {
      rejected.push(tag);
      error ??= DUPLICATE_TAG_MESSAGE;
    } else {
      tags.push(tag);
    }
  }

  return { tags, rejected, error };
}
