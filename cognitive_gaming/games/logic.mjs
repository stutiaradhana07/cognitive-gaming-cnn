export const GAME_CATALOG = [
  {
    game_id: "memory_match",
    name: "Memory Match",
    description: "Find the matching pairs.",
    cognitive_skill: "visual_memory",
    instructions: "Turn over two cards at a time and find each matching pair.",
  },
  {
    game_id: "sequence_memory",
    name: "Sequence Memory",
    description: "Repeat a sequence in the order shown.",
    cognitive_skill: "working_memory",
    instructions: "Look at the sequence, then select the same items in order.",
  },
  {
    game_id: "object_recognition",
    name: "Object Recognition",
    description: "Identify the pictured object.",
    cognitive_skill: "object_identification",
    instructions: "Choose the name that matches the picture.",
  },
  {
    game_id: "routine_sequencing",
    name: "Routine Sequencing",
    description: "Put familiar steps in order.",
    cognitive_skill: "sequencing",
    instructions: "Move the steps until they are in the order shown by the routine.",
  },
];

const LEVELS = {
  memoryPairs: [3, 4, 5, 6, 8],
  sequenceLength: [3, 4, 5, 6, 7],
  objectQuestions: [3, 4, 5, 6, 8],
  objectChoices: [2, 2, 3, 4, 5],
  routineSteps: [3, 3, 4, 4, 5],
};

const MEMORY_SYMBOLS = [
  { label: "cat", emoji: "🐱" },
  { label: "dog", emoji: "🐶" },
  { label: "bird", emoji: "🐦" },
  { label: "horse", emoji: "🐴" },
  { label: "car", emoji: "🚗" },
  { label: "apple", emoji: "🍎" },
  { label: "flower", emoji: "🌼" },
  { label: "boat", emoji: "⛵" },
];

const SEQUENCE_SYMBOLS = ["🔴", "🔵", "🟡", "🟢", "🟣", "🟠"];

export const OBJECTS = [
  { label: "automobile", displayName: "Car", emoji: "🚗" },
  { label: "bird", displayName: "Bird", emoji: "🐦" },
  { label: "cat", displayName: "Cat", emoji: "🐱" },
  { label: "dog", displayName: "Dog", emoji: "🐶" },
  { label: "horse", displayName: "Horse", emoji: "🐴" },
];

export const ROUTINES = [
  {
    name: "Washing hands",
    steps: [
      "Wet hands with water",
      "Apply soap",
      "Rub hands together",
      "Rinse hands",
      "Dry hands",
    ],
  },
  {
    name: "Brushing teeth",
    steps: [
      "Put toothpaste on the brush",
      "Brush the teeth",
      "Rinse the mouth",
      "Rinse the toothbrush",
      "Put the toothbrush away",
    ],
  },
];

function getDifficulty(value) {
  const difficulty = Number(value);
  if (!Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5) {
    throw new RangeError("Difficulty must be an integer from 1 to 5.");
  }
  return difficulty;
}

export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export function createMemoryDeck(difficulty, random = Math.random) {
  const pairCount = LEVELS.memoryPairs[getDifficulty(difficulty) - 1];
  const symbols = shuffle(MEMORY_SYMBOLS, random).slice(0, pairCount);
  return shuffle(
    symbols.flatMap((symbol, pairId) => [
      { id: `${pairId}-a`, pairId, ...symbol },
      { id: `${pairId}-b`, pairId, ...symbol },
    ]),
    random,
  );
}

export function createSequence(difficulty, random = Math.random) {
  const length = LEVELS.sequenceLength[getDifficulty(difficulty) - 1];
  return Array.from(
    { length },
    () => SEQUENCE_SYMBOLS[Math.floor(random() * SEQUENCE_SYMBOLS.length)],
  );
}

export function createObjectRounds(difficulty, random = Math.random) {
  const level = getDifficulty(difficulty) - 1;
  const questionCount = LEVELS.objectQuestions[level];
  const choiceCount = LEVELS.objectChoices[level];

  return Array.from({ length: questionCount }, () => {
    const target = OBJECTS[Math.floor(random() * OBJECTS.length)];
    const distractors = shuffle(
      OBJECTS.filter((item) => item.label !== target.label),
      random,
    ).slice(0, choiceCount - 1);

    return {
      target,
      choices: shuffle([target, ...distractors], random),
    };
  });
}

export function createRoutine(difficulty, random = Math.random) {
  const stepsCount = LEVELS.routineSteps[getDifficulty(difficulty) - 1];
  const routine = ROUTINES[Math.floor(random() * ROUTINES.length)];
  const orderedSteps = routine.steps.slice(0, stepsCount);

  return {
    name: routine.name,
    orderedSteps,
    steps: shuffle(orderedSteps, random),
  };
}

export function scorePositionMatches(expected, actual) {
  if (!Array.isArray(expected) || expected.length === 0 || !Array.isArray(actual)) {
    throw new TypeError("Expected and actual answers must be non-empty arrays.");
  }
  const correct = expected.reduce(
    (count, value, index) => count + Number(actual[index] === value),
    0,
  );
  return Math.round((correct / expected.length) * 100);
}

export function scoreMemoryMatch(matchedPairs, pairAttempts) {
  if (
    !Number.isInteger(matchedPairs) ||
    !Number.isInteger(pairAttempts) ||
    matchedPairs < 0 ||
    pairAttempts < matchedPairs
  ) {
    throw new RangeError("Pair counts must be non-negative and attempts cannot be fewer than matches.");
  }
  if (pairAttempts === 0) return 0;
  return Math.round((matchedPairs / pairAttempts) * 100);
}

export function buildGameplayResult({
  patientId,
  gameId,
  difficulty,
  score,
  attempts,
  completionTimeSeconds,
  status = "completed",
  gameData = {},
}) {
  const patient_id = String(patientId ?? "").trim();
  if (!patient_id) throw new TypeError("A patient ID is required for the result.");
  if (!GAME_CATALOG.some((game) => game.game_id === gameId)) {
    throw new TypeError(`Unknown game ID: ${gameId}`);
  }
  getDifficulty(difficulty);
  if (!Number.isFinite(score) || score < 0 || score > 100) {
    throw new RangeError("Score must be between 0 and 100.");
  }
  if (!Number.isInteger(attempts) || attempts < 0) {
    throw new RangeError("Attempts must be a non-negative integer.");
  }
  if (!Number.isFinite(completionTimeSeconds) || completionTimeSeconds < 0) {
    throw new RangeError("Completion time must be non-negative.");
  }
  if (!["completed", "abandoned"].includes(status)) {
    throw new TypeError("Status must be completed or abandoned.");
  }
  if (gameData === null || typeof gameData !== "object" || Array.isArray(gameData)) {
    throw new TypeError("Game data must be an object.");
  }

  return {
    patient_id,
    game_id: gameId,
    difficulty_level: Number(difficulty),
    score: Math.round(score),
    attempts,
    completion_time_seconds: Math.round(completionTimeSeconds),
    status,
    game_data: gameData,
  };
}
