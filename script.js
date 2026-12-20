// ---------- Elements ----------
const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const filters = document.getElementById("filters");
const emptyMsg = document.getElementById("empty-msg");

// ---------- State ----------
let todos = [];
let currentFilter = "all";
let editingId = null;

// ---------- localStorage ----------
function loadTodos() {
  const data = window.localStorage.getItem("todos");
  todos = data ? JSON.parse(data) : [];
}

function saveTodos() {
  window.localStorage.setItem("todos", JSON.stringify(todos));
}

// ---------- Render (Read) ----------
function render() {
  list.innerHTML = "";

  let visible = todos;
  if (currentFilter === "active") {
    visible = todos.filter(function (t) { return !t.completed; });
  } else if (currentFilter === "completed") {
    visible = todos.filter(function (t) { return t.completed; });
  }

  visible.forEach(function (todo) {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.completed ? " completed" : "");
    li.dataset.id = todo.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.className = "toggle";
    li.appendChild(checkbox);

    if (editingId === todo.id) {
      // Edit mode
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.value = todo.text;
      editInput.className = "edit-input";
      li.appendChild(editInput);

      const saveBtn = document.createElement("button");
      saveBtn.textContent = "Save";
      saveBtn.className = "save-btn";
      li.appendChild(saveBtn);
    } else {
      // Normal mode
      const span = document.createElement("span");
      span.textContent = todo.text;
      li.appendChild(span);

      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.className = "edit-btn";
      li.appendChild(editBtn);
    }

    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.className = "delete-btn";
    li.appendChild(delBtn);

    list.appendChild(li);
  });

  emptyMsg.style.display = visible.length === 0 ? "block" : "none";
}

// ---------- Create ----------
form.addEventListener("submit", function (e) {
  e.preventDefault();
  const text = input.value.trim();
  if (text === "") return;

  todos.push({
    id: Date.now(),
    text: text,
    completed: false
  });

  input.value = "";
  saveTodos();
  render();
});

// ---------- Event delegation on the list (Update / Delete / Toggle) ----------
list.addEventListener("click", function (e) {
  const li = e.target.closest(".todo-item");
  if (!li) return;
  const id = Number(li.dataset.id);

  // Delete
  if (e.target.classList.contains("delete-btn")) {
    todos = todos.filter(function (t) { return t.id !== id; });
    if (editingId === id) editingId = null;
    saveTodos();
    render();
  }

  // Edit
  else if (e.target.classList.contains("edit-btn")) {
    editingId = id;
    render();
  }

  // Save (after edit)
  else if (e.target.classList.contains("save-btn")) {
    const newText = li.querySelector(".edit-input").value.trim();
    if (newText !== "") {
      const todo = todos.find(function (t) { return t.id === id; });
      todo.text = newText;
    }
    editingId = null;
    saveTodos();
    render();
  }

  // Toggle completed
  else if (e.target.classList.contains("toggle")) {
    const todo = todos.find(function (t) { return t.id === id; });
    todo.completed = e.target.checked;
    saveTodos();
    render();
  }
});

// ---------- Event delegation on filters ----------
filters.addEventListener("click", function (e) {
  if (!e.target.classList.contains("filter-btn")) return;

  currentFilter = e.target.dataset.filter;

  document.querySelectorAll(".filter-btn").forEach(function (btn) {
    btn.classList.remove("active");
  });
  e.target.classList.add("active");

  render();
});

// ---------- Start ----------
loadTodos();
render();
