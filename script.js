const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const emptyTitle = document.getElementById("emptyTitle");
const emptyMessage = document.getElementById("emptyMessage");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = [];
try {
  const saved = JSON.parse(localStorage.getItem("tasklyTasks") || "[]");
  tasks = Array.isArray(saved) ? saved.filter(t => t && typeof t.text === "string") : [];
} catch {
  tasks = [];
}
let currentFilter = "all";

function saveTasks() {
  localStorage.setItem("tasklyTasks", JSON.stringify(tasks));
}

function updateSummary() {
  const completed = tasks.filter(task => task.completed).length;
  const total = tasks.length;
  const active = total - completed;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  document.getElementById("completedCount").textContent = completed;
  document.getElementById("totalCount").textContent = total;
  document.getElementById("progressPercent").textContent = `${percent}%`;
  document.getElementById("progressFill").style.width = `${percent}%`;
  document.getElementById("allCount").textContent = total;
  document.getElementById("activeCount").textContent = active;
  document.getElementById("doneCount").textContent = completed;

  const note = total === 0
    ? "Every big achievement starts with one small task."
    : percent === 100
      ? "Amazing work! You completed everything. 🎉"
      : "Keep going — you're making great progress!";
  document.getElementById("progressNote").textContent = note;
}

function renderTasks() {
  taskList.innerHTML = "";
  const visibleTasks = tasks
    .map((task, index) => ({ ...task, index }))
    .filter(task => currentFilter === "all" ||
      (currentFilter === "active" && !task.completed) ||
      (currentFilter === "completed" && task.completed));

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " is-complete" : ""}`;

    const check = document.createElement("button");
    check.className = "check-btn";
    check.type = "button";
    check.textContent = task.completed ? "✓" : "";
    check.setAttribute("aria-label", task.completed ? "Mark task incomplete" : "Mark task complete");
    check.addEventListener("click", () => {
      tasks[task.index].completed = !tasks[task.index].completed;
      saveTasks();
      renderTasks();
    });

    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.text;

    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.type = "button";
    remove.textContent = "✕";
    remove.title = "Delete task";
    remove.setAttribute("aria-label", `Delete ${task.text}`);
    remove.addEventListener("click", () => {
      tasks.splice(task.index, 1);
      saveTasks();
      renderTasks();
    });

    item.append(check, name, remove);
    taskList.appendChild(item);
  });

  const showEmpty = visibleTasks.length === 0;
  emptyState.hidden = !showEmpty;
  if (showEmpty) {
    if (tasks.length && currentFilter === "active") {
      emptyTitle.textContent = "All caught up!";
      emptyMessage.textContent = "There are no tasks left in progress.";
    } else if (tasks.length && currentFilter === "completed") {
      emptyTitle.textContent = "Not completed yet";
      emptyMessage.textContent = "Finish a task and it will show up here.";
    } else {
      emptyTitle.textContent = "A fresh start!";
      emptyMessage.textContent = "Add your first task and make today count.";
    }
  }

  updateSummary();
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    return;
  }
  tasks.unshift({ text, completed: false });
  taskInput.value = "";
  saveTasks();
  currentFilter = "all";
  filterButtons.forEach(button => button.classList.toggle("active", button.dataset.filter === "all"));
  renderTasks();
  taskInput.focus();
});

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.toggle("active", item === button));
    renderTasks();
  });
});

document.getElementById("clearCompleted").addEventListener("click", () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
});

const today = new Intl.DateTimeFormat("en", {
  weekday: "short", month: "short", day: "numeric"
}).format(new Date()).toUpperCase();
document.getElementById("todayLabel").textContent = today;

renderTasks();
