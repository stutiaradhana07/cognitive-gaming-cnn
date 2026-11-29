import assert from "node:assert/strict";
import {
  buildGameplayResult,
  createMemoryDeck,
  createObjectRounds,
  createRoutine,
  createSequence,
  GAME_CATALOG,
  OBJECTS,
  scoreMemoryMatch,
  scorePositionMatches,
} from "./logic.mjs";

const fixedRandom = () => 0.37;

assert.equal(GAME_CATALOG.length, 4);
assert.deepEqual(
  GAME_CATALOG.map((game) => game.game_id),
  ["memory_match", "sequence_memory", "object_recognition", "routine_sequencing"],
);

for (let difficulty = 1; difficulty <= 5; difficulty += 1) {
  const deck = createMemoryDeck(difficulty, fixedRandom);
  const pairIds = new Set(deck.map((card) => card.pairId));
  assert.equal(deck.length % 2, 0);
  assert.equal(deck.length, pairIds.size * 2);

  assert.equal(createSequence(difficulty, fixedRandom).length, difficulty + 2);

  const rounds = createObjectRounds(difficulty, fixedRandom);
  assert.ok(rounds.length >= 3);
  for (const round of rounds) {
    assert.ok(round.choices.some((choice) => choice.label === round.target.label));
    assert.ok(round.choices.length >= 2);
    assert.ok(round.choices.length <= OBJECTS.length);
  }

  const routine = createRoutine(difficulty, fixedRandom);
  assert.equal(routine.steps.length, routine.orderedSteps.length);
  assert.deepEqual([...routine.steps].sort(), [...routine.orderedSteps].sort());
}

assert.equal(scoreMemoryMatch(3, 5), 60);
assert.equal(scoreMemoryMatch(0, 0), 0);
assert.equal(scorePositionMatches(["a", "b", "c"], ["a", "x", "c"]), 67);
assert.throws(() => createMemoryDeck(0), RangeError);

const result = buildGameplayResult({
  patientId: " pat_demo_001 ",
  gameId: "memory_match",
  difficulty: 2,
  score: 75.4,
  attempts: 4,
  completionTimeSeconds: 30.2,
  gameData: { total_pairs: 3, matched_pairs: 3, pair_attempts: 4 },
});
assert.deepEqual(result, {
  patient_id: "pat_demo_001",
  game_id: "memory_match",
  difficulty_level: 2,
  score: 75,
  attempts: 4,
  completion_time_seconds: 30,
  status: "completed",
  game_data: { total_pairs: 3, matched_pairs: 3, pair_attempts: 4 },
});
assert.throws(
  () =>
    buildGameplayResult({
      patientId: "",
      gameId: "memory_match",
      difficulty: 1,
      score: 0,
      attempts: 0,
      completionTimeSeconds: 0,
    }),
  /patient ID/i,
);
assert.throws(
  () =>
    buildGameplayResult({
      patientId: "pat_demo_001",
      gameId: "memory_match",
      difficulty: 1,
      score: 101,
      attempts: 0,
      completionTimeSeconds: 0,
    }),
  /Score/,
);

console.log("Cognitive gaming logic checks passed.");
