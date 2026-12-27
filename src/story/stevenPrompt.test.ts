import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_HISTORY_TURNS,
  buildStevenSystemInstruction,
  trimConversationHistory,
  validateChatMessage,
} from './stevenPrompt';

test('validateChatMessage rejects empty and overly long messages', () => {
  assert.equal(validateChatMessage('   ').valid, false);
  assert.ok(validateChatMessage('   ').error);

  assert.equal(validateChatMessage('a'.repeat(1600)).valid, false);

  const ok = validateChatMessage('  James Webb Prism yourself again.  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.trimmed, 'James Webb Prism yourself again.');
});

test('trimConversationHistory filters invalid entries and caps length', () => {
  const many = Array.from({ length: 24 }, (_, idx) => ({
    role: (idx % 2 === 0 ? 'user' : 'steven') as 'user' | 'steven',
    text: `Turn ${idx + 1}`,
  }));
  const trimmed = trimConversationHistory(many);
  assert.equal(trimmed.length, MAX_HISTORY_TURNS);
  assert.equal(trimmed[0].text, 'Turn 9');
  assert.equal(trimmed[trimmed.length - 1].text, 'Turn 24');
});

test('buildStevenSystemInstruction includes Steven Bish twin, mother, and James Webb Prism context', () => {
  const standard = buildStevenSystemInstruction({ prismMode: false });
  assert.match(standard, /Steven Bish/);
  assert.match(standard, /twin to your sister/i);
  assert.match(standard, /mother/i);
  assert.match(standard, /James Webb/i);
  assert.doesNotMatch(standard, /ACTIVE CALIBRATION — JAMES WEBB PRISM MODE/);

  const prism = buildStevenSystemInstruction({
    prismMode: true,
    currentChapterTitle: 'The Fluorescent Quiet',
    clarityPercent: 45,
    stanceLabel: 'Leaning Toward Friendship',
  });
  assert.match(prism, /ACTIVE CALIBRATION — JAMES WEBB PRISM MODE/);
  assert.match(prism, /45%/);
});
