const STORAGE_KEY = 'todo-app-items';

let todos = loadTodos();
let filter = 'all';

// --- Persistence ---

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// --- Actions ---

function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  todos.push({ id: Date.now(), text: trimmed, completed: false });
  saveTodos();
  render();
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    render();
  }
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveTodos();
  render();
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  saveTodos();
  render();
}

// --- Rendering ---

function visibleTodos() {
  if (filter === 'active')    return todos.filter(t => !t.completed);
  if (filter === 'completed') return todos.filter(t => t.completed);
  return todos;
}

function render() {
  const list = document.getElementById('todo-list');
  const items = visibleTodos();

  list.innerHTML = items.map(todo => `
    <li class="todo-item${todo.completed ? ' completed' : ''}" data-id="${todo.id}">
      <input type="checkbox" id="cb-${todo.id}" ${todo.completed ? 'checked' : ''}>
      <label for="cb-${todo.id}">${escapeHtml(todo.text)}</label>
      <button class="delete-btn" aria-label="削除">✕</button>
    </li>
  `).join('');

  const remaining = todos.filter(t => !t.completed).length;
  document.getElementById('remaining-count').textContent =
    `${remaining}件の未完了タスク`;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// --- Event Listeners ---

document.getElementById('todo-form').addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('todo-input');
  addTodo(input.value);
  input.value = '';
});

document.getElementById('todo-list').addEventListener('click', e => {
  const item = e.target.closest('.todo-item');
  if (!item) return;
  const id = Number(item.dataset.id);

  if (e.target.classList.contains('delete-btn')) {
    deleteTodo(id);
  } else if (e.target.type === 'checkbox' || e.target.tagName === 'LABEL') {
    toggleTodo(id);
  }
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

document.getElementById('clear-completed').addEventListener('click', clearCompleted);

// --- Init ---
render();
