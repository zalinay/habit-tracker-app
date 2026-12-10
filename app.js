const STORAGE_KEY = "habit-tracker-app:habits";

const form = document.getElementById("habit-form");
const input = document.getElementById("habit-input");
const list = document.getElementById("habit-list");
const emptyMessage = document.getElementById("empty-message");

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

// Last 7 days, oldest first, ending with today.
function getLastSevenDays() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push({
      key: dateKey(date),
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      isToday: i === 0,
    });
  }
  return days;
}

let habits = loadHabits();

function toggleDay(habitId, key) {
  const habit = habits.find((h) => h.id === habitId);
  if (!habit) return;
  if (habit.doneDates.includes(key)) {
    habit.doneDates = habit.doneDates.filter((d) => d !== key);
  } else {
    habit.doneDates.push(key);
  }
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

  const todayKey = days[days.length - 1].key;
  const todayLabel = document.createElement("label");
  todayLabel.className = "today-check";
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = habit.doneDates.includes(todayKey);
  checkbox.addEventListener("change", () => toggleDay(habit.id, todayKey));
  todayLabel.append(checkbox, " Today");

  top.append(name, todayLabel);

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
    square.setAttribute("aria-pressed", String(done));
    square.setAttribute("aria-label", `${habit.name}, ${day.label} ${day.key}`);
    square.addEventListener("click", () => toggleDay(habit.id, day.key));

    cell.append(label, square);
    grid.appendChild(cell);
  });

  li.append(top, grid);
  return li;
}

function render() {
  const days = getLastSevenDays();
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
