/*
  Small behavior layer for the prototype.
  Most portal content edits should happen in index.html. This file handles:
  1. Switching the visible page when the dropdown changes.
  2. Keeping the selected page in the URL hash for easy sharing.
  3. Showing a demo-only message for the resource form.
  4. Running the bare-bones Alphabet Soup game.
*/

const pageSelect = document.querySelector("#pageSelect");
const pages = Array.from(document.querySelectorAll(".portal-page"));
const quickExitButton = document.querySelector("[data-quick-exit]");
const resourceForm = document.querySelector("#resourceForm");
const formMessage = document.querySelector("#formMessage");
const openGameButton = document.querySelector("[data-open-game]");
const moduleList = document.querySelector("#moduleList");
const gamePanel = document.querySelector("#gamePanel");
const gameCategory = document.querySelector("#gameCategory");
const gameTitle = document.querySelector("#gameTitle");
const gameInstructions = document.querySelector("#gameInstructions");
const gameArea = document.querySelector("#gameArea");
const gameMessage = document.querySelector("#gameMessage");
const gameScore = document.querySelector("#gameScore");
const soupTiles = document.querySelector("#soupTiles");
const checkGameButton = document.querySelector("[data-check-game]");
const resetGameButton = document.querySelector("[data-reset-game]");
const closeGameButton = document.querySelector("[data-close-game]");

// EDIT: Change this URL if MHA wants the quick exit to go somewhere else.
const quickExitUrl = "https://www.google.com";

/*
  EDIT: Alphabet Soup content starts here.
  Keep the game facts in this array so questions can be reviewed, corrected,
  removed, or expanded without touching the mechanics below.
*/
const alphabetSoupModules = [
  {
    id: "the-ladder",
    title: "The Ladder",
    category: "Publishing",
    interaction: "sequence",
    interactionLabel: "Order the cards",
    tile: "J",
    intro: "Climb through the history of lesbian publishing.",
    instructions:
      "Use the Move up and Move down buttons to put the cards in chronological order.",
    completionText:
      "The Ladder was not merely climbed. It was printed and mailed.",
    items: [
      {
        id: "dob-founded",
        label: "Daughters of Bilitis founded",
        year: "1955",
        order: 1,
        explanation: "The organization came before its national publication.",
      },
      {
        id: "ladder-published",
        label: "The Ladder begins publication",
        year: "1956",
        order: 2,
        explanation:
          "The prompt notes it as the first nationally distributed lesbian magazine in the United States.",
      },
      {
        id: "expands",
        label: "Publication expands beyond a local newsletter",
        year: "Later",
        order: 3,
        explanation: "The publication grew past its first local format.",
      },
      {
        id: "covers",
        label:
          "Later covers begin showing identifiable women rather than relying entirely on silhouettes",
        year: "Later",
        order: 4,
        explanation: "Visibility shifted as the publication and movement changed.",
      },
      {
        id: "final-year",
        label: "Final publication year",
        year: "1972",
        order: 5,
        explanation: "The starter prompt gives 1972 as the final year.",
      },
    ],
  },
  {
    id: "comptons",
    title: "Compton's Cafeteria",
    category: "Resistance",
    interaction: "evidence-sort",
    interactionLabel: "Sort evidence",
    tile: "O",
    intro: "Sort what is documented, inferred, or not supported.",
    instructions:
      "Choose the best evidence bucket for each card. This round models careful history, not speed trivia.",
    completionText:
      "Good history can hold both courage and uncertainty at the same time.",
    groups: [
      { id: "documented", label: "Documented" },
      { id: "inference", label: "Reasonable inference" },
      { id: "unsupported", label: "Not supported" },
    ],
    items: [
      {
        statement: "The uprising occurred before Stonewall.",
        answer: "documented",
        explanation: "The starter prompt places Compton's in 1966.",
      },
      {
        statement: "Police harassment was involved.",
        answer: "documented",
        explanation:
          "The prompt frames the uprising as resistance to police harassment.",
      },
      {
        statement: "The exact date is firmly established.",
        answer: "unsupported",
        explanation:
          "The prompt notes that the surviving record does not establish a precise date.",
      },
      {
        statement: "It was immediately celebrated nationwide.",
        answer: "unsupported",
        explanation:
          "The prompt describes later archival work restoring it to public memory.",
      },
      {
        statement: "A careful retelling should acknowledge incomplete records.",
        answer: "inference",
        explanation:
          "That conclusion follows from the prompt's note that documentation is incomplete.",
      },
    ],
  },
  {
    id: "ballroom",
    title: "Ballroom Terminology",
    category: "Culture",
    interaction: "matching",
    interactionLabel: "Match terms",
    tile: "Y",
    intro: "Match ballroom terms to broad starter definitions.",
    instructions:
      "Match each term to its meaning. These are draft definitions for demonstration and review.",
    completionText:
      "This station points back to specific Black and Latino queer communities, not generic internet slang.",
    pairs: [
      {
        term: "House",
        definition:
          "A competitive group that may also function as a chosen family.",
      },
      {
        term: "House parent",
        definition: "A mentor or leader who supports members of a house.",
      },
      {
        term: "Ball",
        definition: "An event where participants compete for recognition.",
      },
      {
        term: "Category",
        definition: "A defined area of competition at a ball.",
      },
      {
        term: "Vogue",
        definition: "A performance and dance form associated with ballroom.",
      },
      {
        term: "Realness",
        definition:
          "A category focused on how fully a look or role is performed within ballroom rules.",
      },
      {
        term: "Reading",
        definition: "Sharp, often witty critique.",
      },
      {
        term: "Shade",
        definition: "Indirect or subtle criticism.",
      },
    ],
  },
];

const gameTypes = {
  sequence: renderSequenceGame,
  matching: renderMatchingGame,
  "evidence-sort": renderEvidenceSortGame,
};

const gameCheckers = {
  sequence: checkSequenceGame,
  matching: checkMatchingGame,
  "evidence-sort": checkEvidenceSortGame,
};

let activeModule = null;
let activeSequenceItems = [];
const completedModuleIds = new Set();

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function shuffleItems(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function showPage(pageId) {
  const requestedPage = pages.find((page) => page.id === pageId);
  const pageToShow = requestedPage || pages[0];

  pages.forEach((page) => {
    const isActive = page === pageToShow;
    page.hidden = !isActive;
    page.classList.toggle("active", isActive);
  });

  pageSelect.value = pageToShow.id;
  document.title = `${pageToShow.dataset.pageTitle} | MHA Queer Client Portal Prototype`;

  if (window.location.hash.slice(1) !== pageToShow.id) {
    window.history.replaceState(null, "", `#${pageToShow.id}`);
  }
}

function renderScore() {
  gameScore.textContent = String(completedModuleIds.size * 100);

  soupTiles.innerHTML = alphabetSoupModules
    .map((module) => {
      const unlocked = completedModuleIds.has(module.id);
      const label = unlocked ? module.tile : "?";
      return `<span class="soup-tile${unlocked ? " unlocked" : ""}">${label}</span>`;
    })
    .join("");
}

function renderModuleList() {
  moduleList.innerHTML = alphabetSoupModules
    .map((module) => {
      const completed = completedModuleIds.has(module.id);
      return `
        <button
          class="module-card${completed ? " completed" : ""}"
          type="button"
          data-module-id="${escapeHtml(module.id)}"
        >
          <span class="status-tag">${escapeHtml(module.category)}</span>
          <strong>${escapeHtml(module.title)}</strong>
          <span>${escapeHtml(module.intro)}</span>
          <span class="module-meta">
            ${escapeHtml(module.interactionLabel)}${completed ? " | Complete" : ""}
          </span>
        </button>
      `;
    })
    .join("");
}

function launchModule(moduleId) {
  const module = alphabetSoupModules.find((item) => item.id === moduleId);

  if (!module) {
    console.error(`Unknown Alphabet Soup module: ${moduleId}`);
    return;
  }

  const renderer = gameTypes[module.interaction];

  if (!renderer) {
    console.error(`Unsupported interaction: ${module.interaction}`);
    return;
  }

  activeModule = module;
  gamePanel.hidden = false;
  gameCategory.textContent = module.category;
  gameTitle.textContent = module.title;
  gameInstructions.textContent = module.instructions;
  gameMessage.textContent = "";
  checkGameButton.disabled = false;
  renderer(module);
  gamePanel.scrollIntoView({ block: "start", behavior: "smooth" });
}

function renderSequenceGame(module, keepCurrentOrder = false) {
  if (!keepCurrentOrder) {
    activeSequenceItems = shuffleItems(module.items);
  }

  gameArea.innerHTML = `
    <div class="sequence-list">
      ${activeSequenceItems
        .map(
          (item, index) => `
            <article class="sequence-card" data-sequence-index="${index}">
              <div class="sequence-card-title">
                <span>${escapeHtml(item.year)}</span>
                <strong>${escapeHtml(item.label)}</strong>
              </div>
              <p>${escapeHtml(item.explanation)}</p>
              <div class="card-controls">
                <button
                  class="mini-button"
                  type="button"
                  data-move-index="${index}"
                  data-move-direction="up"
                  ${index === 0 ? "disabled" : ""}
                >
                  Move up
                </button>
                <button
                  class="mini-button"
                  type="button"
                  data-move-index="${index}"
                  data-move-direction="down"
                  ${index === activeSequenceItems.length - 1 ? "disabled" : ""}
                >
                  Move down
                </button>
              </div>
              <p class="answer-note"></p>
            </article>
          `
        )
        .join("")}
    </div>
  `;
}

function renderEvidenceSortGame(module) {
  const groupOptions = module.groups
    .map((group) => `<option value="${escapeHtml(group.id)}">${escapeHtml(group.label)}</option>`)
    .join("");

  gameArea.innerHTML = `
    <div class="evidence-list">
      ${module.items
        .map(
          (item, index) => `
            <article class="evidence-card" data-evidence-card="${index}">
              <strong>${escapeHtml(item.statement)}</strong>
              <select data-evidence-index="${index}" aria-label="Sort evidence card ${index + 1}">
                <option value="">Choose one</option>
                ${groupOptions}
              </select>
              <p class="answer-note"></p>
            </article>
          `
        )
        .join("")}
    </div>
  `;
}

function renderMatchingGame(module) {
  const definitionOptions = shuffleItems(module.pairs)
    .map(
      (pair) =>
        `<option value="${escapeHtml(pair.term)}">${escapeHtml(pair.definition)}</option>`
    )
    .join("");

  gameArea.innerHTML = `
    <div class="matching-list">
      ${module.pairs
        .map(
          (pair, index) => `
            <article class="match-row" data-match-row="${index}">
              <strong>${escapeHtml(pair.term)}</strong>
              <div>
                <select data-match-index="${index}" aria-label="Match ${escapeHtml(pair.term)}">
                  <option value="">Choose a definition</option>
                  ${definitionOptions}
                </select>
                <p class="answer-note"></p>
              </div>
            </article>
          `
        )
        .join("")}
    </div>
  `;
}

function checkSequenceGame(module) {
  let correctCount = 0;

  activeSequenceItems.forEach((item, index) => {
    const card = gameArea.querySelector(`[data-sequence-index="${index}"]`);
    const note = card.querySelector(".answer-note");
    const isCorrect = item.order === index + 1;

    card.classList.toggle("correct", isCorrect);
    card.classList.toggle("needs-work", !isCorrect);
    note.textContent = isCorrect
      ? "In the right place."
      : "This card needs a different place on the ladder.";

    if (isCorrect) {
      correctCount += 1;
    }
  });

  if (correctCount === module.items.length) {
    finishRound(module);
  } else {
    gameMessage.textContent = `${correctCount} of ${module.items.length} cards are in the right place. Keep climbing.`;
  }
}

function checkEvidenceSortGame(module) {
  let correctCount = 0;

  module.items.forEach((item, index) => {
    const card = gameArea.querySelector(`[data-evidence-card="${index}"]`);
    const select = gameArea.querySelector(`[data-evidence-index="${index}"]`);
    const note = card.querySelector(".answer-note");
    const isCorrect = select.value === item.answer;

    card.classList.toggle("correct", isCorrect);
    card.classList.toggle("needs-work", !isCorrect);
    note.textContent = select.value
      ? `${isCorrect ? "Correct." : "Try again."} ${item.explanation}`
      : "Choose an evidence bucket.";

    if (isCorrect) {
      correctCount += 1;
    }
  });

  if (correctCount === module.items.length) {
    finishRound(module);
  } else {
    gameMessage.textContent = `${correctCount} of ${module.items.length} evidence cards are sorted correctly.`;
  }
}

function checkMatchingGame(module) {
  let correctCount = 0;

  module.pairs.forEach((pair, index) => {
    const row = gameArea.querySelector(`[data-match-row="${index}"]`);
    const select = gameArea.querySelector(`[data-match-index="${index}"]`);
    const note = row.querySelector(".answer-note");
    const isCorrect = select.value === pair.term;

    row.classList.toggle("correct", isCorrect);
    row.classList.toggle("needs-work", !isCorrect);
    note.textContent = select.value
      ? isCorrect
        ? "Correct match."
        : "Try a different definition."
      : "Choose a definition.";

    if (isCorrect) {
      correctCount += 1;
    }
  });

  if (correctCount === module.pairs.length) {
    finishRound(module);
  } else {
    gameMessage.textContent = `${correctCount} of ${module.pairs.length} terms are matched correctly.`;
  }
}

function finishRound(module) {
  const firstCompletion = !completedModuleIds.has(module.id);
  completedModuleIds.add(module.id);
  renderScore();
  renderModuleList();

  const setComplete = completedModuleIds.size === alphabetSoupModules.length;
  const pointsMessage = firstCompletion ? "You unlocked a soup letter." : "Replay complete.";

  gameMessage.textContent = setComplete
    ? `${module.completionText} ${pointsMessage} Demo set complete: the bowl spells JOY.`
    : `${module.completionText} ${pointsMessage}`;
}

pageSelect.addEventListener("change", (event) => {
  showPage(event.target.value);
});

window.addEventListener("hashchange", () => {
  showPage(window.location.hash.slice(1) || "home");
});

quickExitButton.addEventListener("click", () => {
  window.location.replace(quickExitUrl);
});

openGameButton.addEventListener("click", () => {
  showPage("alphabet-soup");
});

moduleList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-module-id]");

  if (button) {
    launchModule(button.dataset.moduleId);
  }
});

gameArea.addEventListener("click", (event) => {
  const moveButton = event.target.closest("[data-move-index]");

  if (!moveButton || !activeModule || activeModule.interaction !== "sequence") {
    return;
  }

  const fromIndex = Number(moveButton.dataset.moveIndex);
  const toIndex =
    moveButton.dataset.moveDirection === "up" ? fromIndex - 1 : fromIndex + 1;

  if (toIndex < 0 || toIndex >= activeSequenceItems.length) {
    return;
  }

  const movedItem = activeSequenceItems[fromIndex];
  activeSequenceItems[fromIndex] = activeSequenceItems[toIndex];
  activeSequenceItems[toIndex] = movedItem;
  gameMessage.textContent = "";
  renderSequenceGame(activeModule, true);
});

checkGameButton.addEventListener("click", () => {
  if (!activeModule) {
    gameMessage.textContent = "Choose a station first.";
    return;
  }

  gameCheckers[activeModule.interaction](activeModule);
});

resetGameButton.addEventListener("click", () => {
  if (activeModule) {
    launchModule(activeModule.id);
  }
});

closeGameButton.addEventListener("click", () => {
  gamePanel.hidden = true;
  activeModule = null;
  gameMessage.textContent = "";
});

resourceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formMessage.textContent =
    "Demo only: this note was not sent. Replace this with the approved intake process before launch.";
  resourceForm.reset();
});

renderScore();
renderModuleList();
showPage(window.location.hash.slice(1) || "home");
