import { describe, it, expect } from 'vitest';
import { addTags, DUPLICATE_TAG_MESSAGE, MAX_TAG_LENGTH, TOO_LONG_TAG_MESSAGE } from './tags';

describe('addTags', () => {
  it('앞뒤 공백을 제거하고 추가한다', () => {
    const result = addTags([], '  react  ');

    expect(result.tags).toEqual(['react']);
    expect(result.error).toBeNull();
    expect(result.rejected).toEqual([]);
  });

  it('빈 값과 공백만 있는 값은 조용히 무시한다', () => {
    expect(addTags(['a'], '')).toEqual({ tags: ['a'], rejected: [], error: null });
    expect(addTags(['a'], '   ')).toEqual({ tags: ['a'], rejected: [], error: null });
    expect(addTags(['a'], ' , ,')).toEqual({ tags: ['a'], rejected: [], error: null });
  });

  it('대소문자를 구분한다 (React와 react는 다른 태그)', () => {
    const result = addTags(['React'], 'react');

    expect(result.tags).toEqual(['React', 'react']);
    expect(result.error).toBeNull();
  });

  it('같은 노트에 이미 있는 태그는 추가하지 않고 안내 문구를 돌려준다', () => {
    const result = addTags(['react'], ' react ');

    expect(result.tags).toEqual(['react']);
    expect(result.rejected).toEqual(['react']);
    expect(result.error).toBe(DUPLICATE_TAG_MESSAGE);
  });

  it('쉼표로 붙여 넣으면 여러 태그로 나눠 순서대로 추가한다', () => {
    const result = addTags(['a'], 'b, c ,d');

    expect(result.tags).toEqual(['a', 'b', 'c', 'd']);
    expect(result.error).toBeNull();
  });

  it('붙여 넣은 값 안에서 서로 중복되면 뒤의 것을 거부한다', () => {
    const result = addTags([], 'a, b, a');

    expect(result.tags).toEqual(['a', 'b']);
    expect(result.rejected).toEqual(['a']);
    expect(result.error).toBe(DUPLICATE_TAG_MESSAGE);
  });

  it('유효한 태그는 추가하고 거부된 태그만 rejected로 돌려준다', () => {
    const result = addTags(['a'], 'a, b');

    expect(result.tags).toEqual(['a', 'b']);
    expect(result.rejected).toEqual(['a']);
    expect(result.error).toBe(DUPLICATE_TAG_MESSAGE);
  });

  it(`${MAX_TAG_LENGTH}자는 허용하고 ${MAX_TAG_LENGTH + 1}자부터 거부한다`, () => {
    const ok = 'a'.repeat(MAX_TAG_LENGTH);
    const tooLong = 'b'.repeat(MAX_TAG_LENGTH + 1);

    expect(addTags([], ok).tags).toEqual([ok]);

    const result = addTags([], tooLong);
    expect(result.tags).toEqual([]);
    expect(result.rejected).toEqual([tooLong]);
    expect(result.error).toBe(TOO_LONG_TAG_MESSAGE);
  });

  it('공백 제거 후 길이로 20자를 판단한다', () => {
    const result = addTags([], `  ${'a'.repeat(MAX_TAG_LENGTH)}  `);

    expect(result.tags).toEqual(['a'.repeat(MAX_TAG_LENGTH)]);
    expect(result.error).toBeNull();
  });

  it('원본 배열을 변경하지 않는다', () => {
    const current = ['a'];

    addTags(current, 'b');

    expect(current).toEqual(['a']);
  });
});
