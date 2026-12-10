const STORAGE_KEY = "habit-tracker-app:habits";

const form = document.getElementById("habit-form");
const input = document.getElementById("habit-input");
const list = document.getElementById("habit-list");
const emptyMessage = document.getElementById("empty-message");

function loadHabits() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveHabits(habits) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

let habits = loadHabits();

function render() {
  list.innerHTML = "";
  habits.forEach((habit) => {
    const li = document.createElement("li");
    li.textContent = habit.name;
    list.appendChild(li);
  });
  emptyMessage.hidden = habits.length > 0;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = input.value.trim();
  if (!name) return;

  habits.push({ id: Date.now(), name });
  saveHabits(habits);
  render();

  input.value = "";
  input.focus();
});

render();
