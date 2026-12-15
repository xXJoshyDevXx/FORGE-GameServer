import test from 'node:test';
import assert from 'node:assert/strict';
import { mayEdit, sourceScore, sourceWindows } from '../game-server-agent.mjs';

test('native C++ files are editable but workflows and secrets are not', () => {
  assert.equal(mayEdit('FortniteGame/Source/FortniteGame/Private/Athena/AI/CoreAthenaBotManager.cpp'), true);
  assert.equal(mayEdit('Core/Private/Configuration.cpp'), true);
  assert.equal(mayEdit('Server/Boot.cpp'), true);
  assert.equal(mayEdit('Client/Boot.cpp'), false);
  assert.equal(mayEdit('.github/workflows/build.yml'), false);
  assert.equal(mayEdit('automation/game-server-agent.mjs'), false);
  assert.equal(mayEdit('Core/Private/secrets.cpp'), false);
  assert.equal(mayEdit('../Server/Boot.cpp'), false);
});

test('gameplay issue terms rank the relevant gameplay source higher', () => {
  const terms = ['arena', 'bots', 'manager'];
  const relevant = sourceScore('FortniteGame/Source/FortniteGame/Private/Athena/AI/CoreAthenaBotManager.cpp', 'void SpawnBotsForArena();', terms);
  const irrelevant = sourceScore('Engine/Source/Runtime/Core/Private/Math.cpp', 'float Sqrt(float x);', terms);
  assert.ok(relevant > irrelevant);
});

test('source windows include the exact function at the issue location', () => {
  const source = Array.from({ length: 220 }, (_, i) => i === 175 ? 'void ApplyMatchAverageMMR(int rating);' : 'int unrelated_' + i + ' = 0;').join('\n');
  const windows = sourceWindows('Server/Boot.cpp', source, ['applymatchaveragemmr']);
  assert.ok(windows.length >= 1);
  assert.ok(windows[0].excerpt.includes('ApplyMatchAverageMMR'));
});

test('irrelevant source still offers a bounded window', () => {
  const windows = sourceWindows('Core/Private/Boot.cpp', 'void Start();\nvoid Stop();', ['missingterm']);
  assert.equal(windows.length, 1);
  assert.ok(windows[0].excerpt.includes('void Start();'));
});
