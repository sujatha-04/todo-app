let todos = [];
let currentFilter = 'all';

const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const filterBtns = document.querySelectorAll('.filter-btn');

// Load todos from local storage
function loadTodos() {
    const stored = localStorage.getItem('todos');
    if (stored) {
        todos = JSON.parse(stored);
    }
}

// Save todos to local storage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Add new todo
function addTodo() {
    const text = todoInput.value.trim();
    if (text === '') return;

    const todo = {
        id: Date.now(),
        text: text,
        completed: false
    };

    todos.push(todo);
    saveTodos();
    todoInput.value = '';
    renderTodos();
}

// Toggle todo completion
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// Delete todo
function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    renderTodos();
}

// Filter todos (all, completed, pending)
function getFilteredTodos() {
    if (currentFilter === 'completed') {
        return todos.filter(t => t.completed);
    } else if (currentFilter === 'pending') {
        return todos.filter(t => !t.completed);
    }
    return todos;
}

// ✅ UPDATED renderTodos() — includes Edit button and input
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    if (filteredTodos.length === 0) {
        todoList.innerHTML = '<div class="empty-state">No tasks found</div>';
        return;
    }

    todoList.innerHTML = filteredTodos.map(todo => `
        <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
            <input type="checkbox" class="todo-checkbox" 
                   ${todo.completed ? 'checked' : ''} 
                   onchange="toggleTodo(${todo.id})">

            <span class="todo-text">${todo.text}</span>
            <input type="text" class="edit-input" value="${todo.text}" style="display:none;">

            <button class="edit-btn" onclick="editTodo(${todo.id})">Edit</button>
            <button class="delete-btn" onclick="deleteTodo(${todo.id})">Delete</button>
        </li>
    `).join('');
}

// ✅ NEW: Edit todo function
function editTodo(id) {
    const todoItem = document.querySelector(`[data-id="${id}"]`);
    const editInput = todoItem.querySelector('.edit-input');
    const textSpan = todoItem.querySelector('.todo-text');

    if (todoItem.classList.contains('editing')) {
        // Save changes
        const newText = editInput.value.trim();
        if (newText === '') return;

        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.text = newText;
            saveTodos();
            renderTodos();
        }
    } else {
        // Enter edit mode
        todoItem.classList.add('editing');
        textSpan.style.display = 'none';
        editInput.style.display = 'inline-block';
        editInput.focus();
    }
}

// ✅ Allow saving edit using Enter key
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && e.target.classList.contains('edit-input')) {
        const todoItem = e.target.closest('.todo-item');
        const id = parseInt(todoItem.dataset.id);
        editTodo(id);
    }
});

// Event listeners for adding and filtering todos
addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTodo();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTodos();
    });
});

// Initialize app
loadTodos();
renderTodos();
