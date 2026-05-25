import { describe, expect, it } from 'vitest';

import {
  buildInlineMentionParts,
  inlineMentionToken,
  type InlineMentionEntity,
  type InlineMentionPart,
} from '../../src/utils/inlineMentions';

const skill = (label: string, id = label): InlineMentionEntity => ({
  id,
  kind: 'skill',
  label,
});

function textPart(text: string): InlineMentionPart {
  return { kind: 'text', text };
}

describe('inlineMentionToken', () => {
  it('prefixes labels with @ unless already prefixed', () => {
    expect(inlineMentionToken('packager')).toBe('@packager');
    expect(inlineMentionToken('@packager')).toBe('@packager');
  });
});

describe('buildInlineMentionParts', () => {
  it('returns null when no text is provided', () => {
    expect(buildInlineMentionParts('', [skill('a')])).toBeNull();
  });

  it('returns null when the text has no recognisable mention', () => {
    expect(buildInlineMentionParts('plain text', [skill('packager')], { highlightUnknown: false })).toBeNull();
  });

  it('splits text around a known mention at the start', () => {
    const parts = buildInlineMentionParts('@packager run', [skill('packager')]);
    expect(parts).toEqual([
      { kind: 'mention', entity: expect.objectContaining({ label: 'packager' }), text: '@packager' },
      textPart(' run'),
    ]);
  });

  it('only matches mentions on whitespace/punctuation boundaries', () => {
    expect(
      buildInlineMentionParts('email@packager.dev', [skill('packager')], { highlightUnknown: false }),
    ).toBeNull();
  });

  it('handles two adjacent known mentions and preserves surrounding text', () => {
    const parts = buildInlineMentionParts('hi @a @b end', [skill('a'), skill('b')]);
    expect(parts).toEqual([
      textPart('hi '),
      { kind: 'mention', entity: expect.objectContaining({ label: 'a' }), text: '@a' },
      textPart(' '),
      { kind: 'mention', entity: expect.objectContaining({ label: 'b' }), text: '@b' },
      textPart(' end'),
    ]);
  });

  it('marks @-tokens as unknown when highlightUnknown is enabled', () => {
    const parts = buildInlineMentionParts('use @nope here', []);
    expect(parts).toEqual([
      textPart('use '),
      { kind: 'mention', entity: expect.objectContaining({ kind: 'unknown', label: 'nope' }), text: '@nope' },
      textPart(' here'),
    ]);
  });

  it('prefers the longer token when two known entities share a prefix', () => {
    const parts = buildInlineMentionParts('@packager-mini ok', [skill('packager'), skill('packager-mini')]);
    expect(parts?.[0]).toEqual({
      kind: 'mention',
      entity: expect.objectContaining({ label: 'packager-mini' }),
      text: '@packager-mini',
    });
  });
});
