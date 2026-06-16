const askScreen = document.querySelector("#ask-screen");
const calendarScreen = document.querySelector("#calendar-screen");
const doneScreen = document.querySelector("#done-screen");
const yesBtn = document.querySelector("#yes-btn");
const noBtn = document.querySelector("#no-btn");
const buttonZone = document.querySelector("#button-zone");
const noNote = document.querySelector("#no-note");
const backBtn = document.querySelector("#back-btn");
const daysGrid = document.querySelector("#days-grid");
const timeGrid = document.querySelector("#time-grid");
const planGrid = document.querySelector("#plan-grid");
const confirmBtn = document.querySelector("#confirm-btn");
const resultText = document.querySelector("#result-text");
const copyBtn = document.querySelector("#copy-btn");
const copyNote = document.querySelector("#copy-note");
const againBtn = document.querySelector("#again-btn");
const prevWeekBtn = document.querySelector("#prev-week");
const nextWeekBtn = document.querySelector("#next-week");
const dateRange = document.querySelector("#date-range");
const sincerityLabel = document.querySelector("#sincerity-label");
const meterFill = document.querySelector("#meter-fill");

const notes = [
  "The No button looks nervous because the invitation is too good.",
  "Nope. It just remembered Anthony made this for Steffie.",
  "Almost. But the sincerity level went up instead.",
  "The No button has quietly resigned from the decision.",
  "At this point, Yes is basically doing community service.",
];

const sincerityLabels = [
  "Already very high",
  "Somehow higher",
  "Anthony is clearly trying",
  "This is now officially thoughtful",
  "Maximum Steffie-specific effort",
];

const times = ["10:30 AM", "1:00 PM", "3:30 PM", "6:30 PM", "8:00 PM"];
const state = {
  noDodges: 0,
  weekOffset: 0,
  selectedDate: null,
  selectedTime: null,
  selectedPlan: "Coffee + a walk",
};

function switchScreen(screen) {
  [askScreen, calendarScreen, doneScreen].forEach((item) => {
    item.classList.toggle("screen-active", item === screen);
  });
  window.scrollTo(0, 0);
}

function setInitialNoPosition() {
  noBtn.style.left = "";
  noBtn.style.top = "";
  noBtn.style.transform = "";
  noNote.textContent = notes[0];
  updateSincerity();
}

function updateSincerity() {
  const level = Math.min(state.noDodges, sincerityLabels.length - 1);
  sincerityLabel.textContent = sincerityLabels[level];
  meterFill.style.width = `${Math.min(100, 82 + level * 4)}%`;

  if (state.noDodges >= 3) {
    yesBtn.querySelector("span").textContent = "Yes, obviously";
  } else {
    yesBtn.querySelector("span").textContent = "Yes";
  }
}

function moveNoButton() {
  const zone = buttonZone.getBoundingClientRect();
  const button = noBtn.getBoundingClientRect();
  const yes = yesBtn.getBoundingClientRect();
  const current = {
    left: button.left - zone.left,
    top: button.top - zone.top,
  };
  const yesBounds = {
    left: yes.left - zone.left - 18,
    right: yes.right - zone.left + 18,
    top: yes.top - zone.top - 18,
    bottom: yes.bottom - zone.top + 18,
  };
  const maxLeft = Math.max(0, zone.width - button.width - 10);
  const maxTop = Math.max(0, zone.height - button.height - 10);
  let left = 5;
  let top = 5;

  for (let attempt = 0; attempt < 24; attempt += 1) {
    left = Math.round(5 + Math.random() * maxLeft);
    top = Math.round(5 + Math.random() * maxTop);

    const overlapsYes =
      left < yesBounds.right &&
      left + button.width > yesBounds.left &&
      top < yesBounds.bottom &&
      top + button.height > yesBounds.top;
    const movedFarEnough = Math.hypot(left - current.left, top - current.top) > 76;

    if (!overlapsYes && movedFarEnough) break;
  }

  state.noDodges += 1;
  noBtn.style.left = `${left}px`;
  noBtn.style.top = `${top}px`;
  noBtn.style.transform = `rotate(${Math.random() > 0.5 ? 5 : -5}deg)`;
  noNote.textContent = notes[Math.min(state.noDodges, notes.length - 1)];
  updateSincerity();
}

function dodgeNearPointer(event) {
  const rect = noBtn.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const distance = Math.hypot(event.clientX - centerX, event.clientY - centerY);

  if (distance < 120) {
    moveNoButton();
  }
}

function launchConfetti() {
  const colors = ["#ff6f91", "#69d6b3", "#ffd86b", "#92c8ff", "#6d62d8"];

  for (let i = 0; i < 38; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 220}ms`;
    piece.style.transform = `rotate(${Math.random() * 180}deg)`;
    document.body.append(piece);
    setTimeout(() => piece.remove(), 1600);
  }
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function startOfDisplayWeek() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return addDays(today, state.weekOffset * 7);
}

function formatDate(date, options) {
  return new Intl.DateTimeFormat("en-US", options).format(date);
}

function dateId(date) {
  return date.toISOString().slice(0, 10);
}

function renderDays() {
  const start = startOfDisplayWeek();
  const end = addDays(start, 6);
  dateRange.textContent = `${formatDate(start, { month: "short", day: "numeric" })} - ${formatDate(end, {
    month: "short",
    day: "numeric",
  })}`;

  daysGrid.innerHTML = "";

  for (let i = 0; i < 7; i += 1) {
    const date = addDays(start, i);
    const button = document.createElement("button");
    const id = dateId(date);
    button.className = "day";
    button.type = "button";
    button.dataset.date = id;
    button.innerHTML = `
      <small>${formatDate(date, { weekday: "short" })}</small>
      <strong>${formatDate(date, { day: "numeric" })}</strong>
      <em>${i === 4 ? "best odds" : i === 6 ? "cozy" : "open"}</em>
    `;
    button.classList.toggle("selected", state.selectedDate === id);
    button.addEventListener("click", () => {
      state.selectedDate = id;
      renderDays();
      updateConfirm();
    });
    daysGrid.append(button);
  }
}

function renderTimes() {
  timeGrid.innerHTML = "";

  times.forEach((time) => {
    const button = document.createElement("button");
    button.className = "time";
    button.type = "button";
    button.textContent = time;
    button.classList.toggle("selected", state.selectedTime === time);
    button.addEventListener("click", () => {
      state.selectedTime = time;
      renderTimes();
      updateConfirm();
    });
    timeGrid.append(button);
  });
}

function updateConfirm() {
  confirmBtn.disabled = !(state.selectedDate && state.selectedTime);
}

function readableSelectedDate() {
  const date = new Date(`${state.selectedDate}T12:00:00`);
  return formatDate(date, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function selectedSummary() {
  return `Anthony and Steffie: ${readableSelectedDate()} at ${state.selectedTime} - ${state.selectedPlan}. Anthony handles the plan; Steffie brings the final approval.`;
}

buttonZone.addEventListener("pointermove", dodgeNearPointer);
noBtn.addEventListener("pointerenter", moveNoButton);
noBtn.addEventListener("focus", moveNoButton);
noBtn.addEventListener("touchstart", (event) => {
  event.preventDefault();
  moveNoButton();
});
noBtn.addEventListener("click", (event) => {
  event.preventDefault();
  moveNoButton();
});

yesBtn.addEventListener("click", () => {
  launchConfetti();
  renderDays();
  renderTimes();
  setTimeout(() => switchScreen(calendarScreen), 420);
});

backBtn.addEventListener("click", () => {
  switchScreen(askScreen);
  setInitialNoPosition();
});

prevWeekBtn.addEventListener("click", () => {
  state.weekOffset = Math.max(0, state.weekOffset - 1);
  renderDays();
});

nextWeekBtn.addEventListener("click", () => {
  state.weekOffset += 1;
  renderDays();
});

planGrid.addEventListener("click", (event) => {
  const selected = event.target.closest(".plan");
  if (!selected) return;

  state.selectedPlan = selected.dataset.plan;
  document.querySelectorAll(".plan").forEach((plan) => {
    plan.classList.toggle("selected", plan === selected);
  });
});

confirmBtn.addEventListener("click", () => {
  resultText.textContent = selectedSummary();
  copyNote.textContent = "";
  launchConfetti();
  switchScreen(doneScreen);
});

copyBtn.addEventListener("click", async () => {
  const text = `Date plan for Anthony and Steffie: ${readableSelectedDate()} at ${state.selectedTime} - ${state.selectedPlan}`;

  try {
    await navigator.clipboard.writeText(text);
    copyNote.textContent = "Copied. Now it is dangerously official.";
  } catch {
    copyNote.textContent = text;
  }
});

againBtn.addEventListener("click", () => {
  switchScreen(calendarScreen);
});

updateSincerity();
