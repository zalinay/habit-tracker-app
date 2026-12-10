const STORAGE_KEY = "habit-tracker-app:habits";

const form = document.getElementById("habit-form");
const input = document.getElementById("habit-input");
const list = document.getElementById("habit-list");
const emptyMessage = document.getElementById("empty-message");
const counter = document.getElementById("counter");
const counterDone = document.getElementById("counter-done");
const counterTotal = document.getElementById("counter-total");
const counterFill = document.getElementById("counter-fill");

function loadHabits() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(data)) return [];
    return data.map((habit) => ({
      ...habit,
      doneDates: Array.isArray(habit.doneDates) ? habit.doneDates : [],
    }));
  } catch {
    return [];
  }
}

function saveHabits(habits) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

// Local-date key like "2026-12-10" (avoids toISOString, which uses UTC).
function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// The current week, Monday to Sunday (left to right).
function getCurrentWeek() {
  const now = new Date();
  const daysSinceMonday = (now.getDay() + 6) % 7;
  const days = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceMonday + i);
    days.push({
      key: dateKey(date),
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      isToday: i === daysSinceMonday,
      isFuture: i > daysSinceMonday,
    });
  }
  return days;
}

// Remembers the square just toggled so it can play a small pop animation.
let justToggled = null;

let habits = loadHabits();

function toggleDay(habitId, key) {
  const habit = habits.find((h) => h.id === habitId);
  if (!habit) return;
  if (habit.doneDates.includes(key)) {
    habit.doneDates = habit.doneDates.filter((d) => d !== key);
  } else {
    habit.doneDates.push(key);
  }
  justToggled = `${habitId}:${key}`;
  saveHabits(habits);
  render();
  justToggled = null;
}

function deleteHabit(habitId) {
  const habit = habits.find((h) => h.id === habitId);
  if (!habit) return;
  if (!confirm(`Remove "${habit.name}" and its history?`)) return;
  habits = habits.filter((h) => h.id !== habitId);
  saveHabits(habits);
  render();
}

function createHabitItem(habit, days) {
  const li = document.createElement("li");
  li.className = "habit";

  const top = document.createElement("div");
  top.className = "habit-top";

  const name = document.createElement("span");
  name.className = "habit-name";
  name.textContent = habit.name;

  const todayKey = days.find((d) => d.isToday).key;
  const todayLabel = document.createElement("label");
  todayLabel.className = "today-check";
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = habit.doneDates.includes(todayKey);
  checkbox.addEventListener("change", () => toggleDay(habit.id, todayKey));
  todayLabel.append(checkbox, " Today");

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "delete-btn";
  remove.textContent = "\u00d7";
  remove.setAttribute("aria-label", `Remove ${habit.name}`);
  remove.title = "Remove habit";
  remove.addEventListener("click", () => deleteHabit(habit.id));

  const actions = document.createElement("div");
  actions.className = "habit-actions";
  actions.append(todayLabel, remove);

  top.append(name, actions);

  const grid = document.createElement("div");
  grid.className = "week-grid";

  days.forEach((day) => {
    const cell = document.createElement("div");
    cell.className = "day";

    const label = document.createElement("span");
    label.className = "day-label";
    label.textContent = day.label;

    const done = habit.doneDates.includes(day.key);
    const square = document.createElement("button");
    square.type = "button";
    square.className = "day-square";
    if (done) square.classList.add("done");
    if (day.isToday) square.classList.add("today");
    if (day.isFuture) square.disabled = true;
    if (justToggled === `${habit.id}:${day.key}`) square.classList.add("pop");
    square.setAttribute("aria-pressed", String(done));
    square.setAttribute("aria-label", `${habit.name}, ${day.label} ${day.key}`);
    square.addEventListener("click", () => toggleDay(habit.id, day.key));

    cell.append(label, square);
    grid.appendChild(cell);
  });

  li.append(top, grid);
  return li;
}

function renderCounter(todayKey) {
  const total = habits.length;
  const done = habits.filter((h) => h.doneDates.includes(todayKey)).length;
  counterDone.textContent = done;
  counterTotal.textContent = total;
  counterFill.style.width = total ? `${(done / total) * 100}%` : "0%";
  counter.classList.toggle("all-done", total > 0 && done === total);
}

function render() {
  const days = getCurrentWeek();
  renderCounter(days.find((d) => d.isToday).key);
  list.innerHTML = "";
  habits.forEach((habit) => list.appendChild(createHabitItem(habit, days)));
  emptyMessage.hidden = habits.length > 0;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = input.value.trim();
  if (!name) return;

  habits.push({ id: Date.now(), name, doneDates: [] });
  saveHabits(habits);
  render();

  input.value = "";
  input.focus();
});

// Re-render when returning to the tab so the grid rolls over after midnight.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) render();
});

render();
