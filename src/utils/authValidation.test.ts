import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateLoginInput,
  validatePlaylistName,
  validateRegisterInput,
} from './authValidation';

test('validateLoginInput rejects empty or invalid fields and accepts valid credentials', () => {
  const empty = validateLoginInput('', '');
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.password);

  const badEmail = validateLoginInput('invalido', '123456');
  assert.equal(badEmail.valid, false);
  assert.ok(badEmail.errors.email);

  const shortPass = validateLoginInput('mc@noise.br', '123');
  assert.equal(shortPass.valid, false);
  assert.ok(shortPass.errors.password);

  const ok = validateLoginInput('demo@noise.br', 'Noise2026!');
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
});

test('validateRegisterInput validates name, email, and password length', () => {
  const missingName = validateRegisterInput('A', 'mc@noise.br', 'abcdef');
  assert.equal(missingName.valid, false);
  assert.ok(missingName.errors.name);

  const valid = validateRegisterInput('Killa Z', 'killa@noise.br', 'trap2026');
  assert.equal(valid.valid, true);
});

test('validatePlaylistName enforces non-empty and max length', () => {
  assert.ok(validatePlaylistName('   '));
  assert.ok(validatePlaylistName('a'.repeat(49)));
  assert.equal(validatePlaylistName('Treino Pesado'), null);
});
