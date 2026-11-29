import {
  buildGameplayResult,
  createMemoryDeck,
  createObjectRounds,
  createRoutine,
  createSequence,
  GAME_CATALOG,
  scoreMemoryMatch,
  scorePositionMatches,
} from "./logic.mjs";

const byId = (id) => document.getElementById(id);
const gameSelect = byId("game-select");
const difficultySelect = byId("difficulty-select");
const patientIdInput = byId("patient-id");
const gameContent = byId("game-content");
const gameStatus = byId("game-status");
const startButton = byId("start-button");
const stopButton = byId("stop-button");
const downloadButton = byId("download-button");

let session = null;
let latestResult = null;

function makeElement(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function makeButton(text, onClick, className = "button button-secondary") {
  const button = makeElement("button", text, className);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

function setStatus(message, kind = "") {
  gameStatus.textContent = message;
  gameStatus.className = `status${kind ? ` status-${kind}` : ""}`;
}

function addGameChoices() {
  for (const game of GAME_CATALOG) {
    const option = makeElement("option", game.name);
    option.value = game.game_id;
    gameSelect.append(option);
  }
}

function startGame() {
  const gameId = gameSelect.value;
  const difficulty = Number(difficultySelect.value);
  const patientId = patientIdInput.value.trim();
  if (!patientId) throw new TypeError("Enter a demo patient ID before starting.");
  const common = {
    gameId,
    difficulty,
    patientId,
    startedAt: Date.now(),
    attempts: 0,
    correctAnswers: 0,
  };

  switch (gameId) {
    case "memory_match":
      session = {
        ...common,
        cards: createMemoryDeck(difficulty),
        matched: new Set(),
        selected: [],
        pairAttempts: 0,
      };
      break;
    case "sequence_memory":
      session = {
        ...common,
        sequence: createSequence(difficulty),
        userSequence: [],
        sequenceHidden: false,
      };
      break;
    case "object_recognition":
      session = {
        ...common,
        rounds: createObjectRounds(difficulty),
        roundIndex: 0,
        awaitingNext: false,
      };
      break;
    case "routine_sequencing":
      session = { ...common, routine: createRoutine(difficulty) };
      break;
    default:
      throw new TypeError(`Unknown game ID: ${gameId}`);
  }

  startButton.disabled = true;
  stopButton.disabled = false;
  setStatus("Take your time. You can finish early whenever you wish.");
  renderGame();
}

function finishSession({ score, status, gameData }) {
  if (!session) return;
  const completionTimeSeconds = Math.max(
    0,
    Math.round((Date.now() - session.startedAt) / 1000),
  );
  try {
    latestResult = buildGameplayResult({
      patientId: session.patientId,
      gameId: session.gameId,
      difficulty: session.difficulty,
      score,
      attempts: session.attempts,
      completionTimeSeconds,
      status,
      gameData,
    });
  } catch (error) {
    setStatus(error.message, "error");
    return;
  }

  session = null;
  startButton.disabled = false;
  stopButton.disabled = true;
  downloadButton.disabled = false;
  gameContent.replaceChildren(
    makeElement("h3", status === "completed" ? "Game complete" : "Game stopped"),
    makeElement("p", `Score: ${latestResult.score} out of 100`),
    makeElement(
      "p",
      status === "abandoned"
        ? "This session is marked as abandoned. Its score is not a measure of ability."
        : "This is an activity score, not a clinical assessment.",
    ),
  );
  setStatus("You may start another game or download the latest result.", "success");
}

function finishEarly() {
  if (!session) return;
  const gameData = getPartialGameData();
  const score = getPartialScore();
  finishSession({ score, status: "abandoned", gameData });
}

function getPartialScore() {
  if (session.gameId === "memory_match") {
    return scoreMemoryMatch(session.matched.size / 2, session.pairAttempts);
  }
  if (session.gameId === "sequence_memory") {
    return scorePositionMatches(session.sequence, session.userSequence);
  }
  if (session.gameId === "object_recognition") {
    return session.attempts === 0
      ? 0
      : Math.round((session.correctAnswers / session.attempts) * 100);
  }
  return 0;
}

function getPartialGameData() {
  if (session.gameId === "memory_match") {
    return {
      total_pairs: session.cards.length / 2,
      matched_pairs: session.matched.size / 2,
      pair_attempts: session.pairAttempts,
    };
  }
  if (session.gameId === "sequence_memory") {
    return {
      sequence_length: session.sequence.length,
      answered_positions: session.userSequence.length,
      correct_positions: session.userSequence.reduce(
        (count, symbol, index) => count + Number(symbol === session.sequence[index]),
        0,
      ),
    };
  }
  if (session.gameId === "object_recognition") {
    return {
      total_questions: session.rounds.length,
      answered_questions: session.attempts,
      correct_answers: session.correctAnswers,
    };
  }
  return {
    routine_name: session.routine.name,
    total_steps: session.routine.orderedSteps.length,
  };
}

function renderGame() {
  gameContent.replaceChildren();
  if (!session) return;

  if (session.gameId === "memory_match") renderMemoryGame();
  if (session.gameId === "sequence_memory") renderSequenceGame();
  if (session.gameId === "object_recognition") renderObjectGame();
  if (session.gameId === "routine_sequencing") renderRoutineGame();
}

function renderMemoryGame() {
  const grid = makeElement("div", undefined, "card-grid");
  for (const card of session.cards) {
    const isMatched = session.matched.has(card.id);
    const isSelected = session.selected.some((selected) => selected.id === card.id);
    const button = makeButton(
      isMatched || isSelected ? card.emoji : "Show",
      () => selectMemoryCard(card),
      "game-card",
    );
    button.disabled = isMatched || session.selected.length === 2;
    button.setAttribute("aria-label", isMatched || isSelected ? card.label : "Hidden card");
    button.setAttribute("aria-pressed", String(isSelected || isMatched));
    if (isMatched) button.classList.add("is-matched");
    grid.append(button);
  }
  gameContent.append(
    makeElement("p", `Pairs found: ${session.matched.size / 2} of ${session.cards.length / 2}`),
    grid,
  );
  if (session.selected.length === 2 && session.selected[0].pairId !== session.selected[1].pairId) {
    gameContent.append(
      makeButton("Hide these cards", () => {
        session.selected = [];
        setStatus("Choose another pair.");
        renderGame();
      }),
    );
  }
}

function selectMemoryCard(card) {
  if (!session || session.selected.length >= 2) return;
  session.selected.push(card);
  if (session.selected.length === 2) {
    session.pairAttempts += 1;
    if (session.selected[0].pairId === session.selected[1].pairId) {
      session.matched.add(session.selected[0].id);
      session.matched.add(session.selected[1].id);
      session.selected = [];
      if (session.matched.size === session.cards.length) {
        finishSession({
          score: scoreMemoryMatch(session.cards.length / 2, session.pairAttempts),
          status: "completed",
          gameData: {
            total_pairs: session.cards.length / 2,
            matched_pairs: session.matched.size / 2,
            pair_attempts: session.pairAttempts,
          },
        });
        return;
      }
      setStatus("A match. Well done.");
    } else {
      setStatus("Those cards do not match. Hide them when you are ready.");
    }
  }
  renderGame();
}

function renderSequenceGame() {
  const sequenceDisplay = makeElement("div", undefined, "sequence-list");
  const sequenceToShow = session.sequenceHidden ? [] : session.sequence;
  for (const symbol of sequenceToShow) {
    sequenceDisplay.append(makeElement("span", symbol, "game-card"));
  }
  gameContent.append(
    makeElement("p", session.sequenceHidden ? "Now repeat the sequence." : "Study this sequence."),
    sequenceDisplay,
  );

  if (!session.sequenceHidden) {
    gameContent.append(
      makeButton("Hide sequence and begin", () => {
        session.sequenceHidden = true;
        setStatus("Select each symbol in the same order.");
        renderGame();
      }),
    );
    return;
  }

  gameContent.append(makeElement("p", `Selected: ${session.userSequence.length} of ${session.sequence.length}`));
  const choices = makeElement("div", undefined, "answer-list");
  for (const symbol of ["🔴", "🔵", "🟡", "🟢", "🟣", "🟠"]) {
    choices.append(
      makeButton(symbol, () => {
        session.userSequence.push(symbol);
        session.attempts += 1;
        if (session.userSequence.length === session.sequence.length) {
          const score = scorePositionMatches(session.sequence, session.userSequence);
          const correct = session.userSequence.reduce(
            (count, value, index) => count + Number(value === session.sequence[index]),
            0,
          );
          finishSession({
            score,
            status: "completed",
            gameData: {
              sequence_length: session.sequence.length,
              correct_positions: correct,
            },
          });
          return;
        }
        renderGame();
      }, "answer-button"),
    );
  }
  gameContent.append(choices);
}

function renderObjectGame() {
  const round = session.rounds[session.roundIndex];
  gameContent.append(
    makeElement("p", `Question ${session.roundIndex + 1} of ${session.rounds.length}`),
    makeElement("div", round.target.emoji, "game-card"),
  );

  if (session.awaitingNext) {
    gameContent.append(
      makeButton("Next question", () => {
        session.roundIndex += 1;
        session.awaitingNext = false;
        renderGame();
      }),
    );
    return;
  }

  const answers = makeElement("div", undefined, "answer-list");
  for (const choice of round.choices) {
    answers.append(
      makeButton(choice.displayName, () => {
        session.attempts += 1;
        const correct = choice.label === round.target.label;
        session.correctAnswers += Number(correct);
        session.awaitingNext = true;
        setStatus(correct ? "That is right." : "That was not the match for this picture.");
        if (session.roundIndex === session.rounds.length - 1) {
          const score = Math.round((session.correctAnswers / session.rounds.length) * 100);
          finishSession({
            score,
            status: "completed",
            gameData: {
              total_questions: session.rounds.length,
              correct_answers: session.correctAnswers,
            },
          });
          return;
        }
        renderGame();
      }, "answer-button"),
    );
  }
  gameContent.append(answers);
}

function renderRoutineGame() {
  gameContent.append(
    makeElement("p", `Routine: ${session.routine.name}`),
    makeElement("p", "Use the move buttons to put the steps in order."),
  );
  const list = makeElement("div", undefined, "routine-list");
  session.routine.steps.forEach((step, index) => {
    const row = makeElement("div", undefined, "routine-item");
    row.append(makeElement("span", `${index + 1}. ${step}`));
    row.append(
      makeButton("Move up", () => moveRoutineStep(index, -1), "move-button"),
      makeButton("Move down", () => moveRoutineStep(index, 1), "move-button"),
    );
    row.children[1].disabled = index === 0;
    row.children[2].disabled = index === session.routine.steps.length - 1;
    list.append(row);
  });
  gameContent.append(
    list,
    makeButton("Submit order", () => {
      session.attempts = 1;
      const score = scorePositionMatches(
        session.routine.orderedSteps,
        session.routine.steps,
      );
      const correct = session.routine.steps.reduce(
        (count, step, index) => count + Number(step === session.routine.orderedSteps[index]),
        0,
      );
      finishSession({
        score,
        status: "completed",
        gameData: {
          routine_name: session.routine.name,
          total_steps: session.routine.steps.length,
          correct_positions: correct,
        },
      });
    }),
  );
}

function moveRoutineStep(index, direction) {
  const newIndex = index + direction;
  if (newIndex < 0 || newIndex >= session.routine.steps.length) return;
  [session.routine.steps[index], session.routine.steps[newIndex]] = [
    session.routine.steps[newIndex],
    session.routine.steps[index],
  ];
  renderGame();
}

function downloadResult() {
  if (!latestResult) return;
  const blob = new Blob([`${JSON.stringify(latestResult, null, 2)}\n`], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = makeElement("a");
  link.href = url;
  link.download = `${latestResult.game_id}-result.json`;
  link.click();
  URL.revokeObjectURL(url);
}

startButton.addEventListener("click", () => {
  try {
    startGame();
  } catch (error) {
    setStatus(error.message, "error");
  }
});
stopButton.addEventListener("click", finishEarly);
downloadButton.addEventListener("click", downloadResult);
addGameChoices();
