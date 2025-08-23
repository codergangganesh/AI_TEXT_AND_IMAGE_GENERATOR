class TodoList {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.bindEvents();
        this.render();
        this.updateStats();
        this.toggleEmptyState();
    }

    bindEvents() {
        // Form submission
        document.getElementById('todo-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // Clear completed button
        document.getElementById('clear-completed').addEventListener('click', () => {
            this.clearCompleted();
        });
    }

    addTodo() {
        const input = document.getElementById('todo-input');
        const text = input.value.trim();
        
        if (text) {
            const todo = {
                id: Date.now(),
                text: text,
                completed: false,
                createdAt: new Date().toISOString()
            };
            
            this.todos.unshift(todo);
            this.saveToStorage();
            this.render();
            this.updateStats();
            this.toggleEmptyState();
            
            input.value = '';
            input.focus();
        }
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToStorage();
            this.render();
            this.updateStats();
        }
    }

    deleteTodo(id) {
        const todoElement = document.querySelector(`[data-id="${id}"]`);
        if (todoElement) {
            todoElement.classList.add('removing');
            setTimeout(() => {
                this.todos = this.todos.filter(t => t.id !== id);
                this.saveToStorage();
                this.render();
                this.updateStats();
                this.toggleEmptyState();
            }, 300);
        }
    }

    clearCompleted() {
        this.todos = this.todos.filter(t => !t.completed);
        this.saveToStorage();
        this.render();
        this.updateStats();
        this.toggleEmptyState();
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.render();
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            default:
                return this.todos;
        }
    }

    render() {
        const todoList = document.getElementById('todo-list');
        const filteredTodos = this.getFilteredTodos();
        
        todoList.innerHTML = '';
        
        filteredTodos.forEach(todo => {
            const todoElement = this.createTodoElement(todo);
            todoList.appendChild(todoElement);
        });
        
        // Show/hide clear completed button
        const clearBtn = document.getElementById('clear-completed');
        const hasCompleted = this.todos.some(t => t.completed);
        clearBtn.style.display = hasCompleted ? 'block' : 'none';
    }

    createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;
        
        li.innerHTML = `
            <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" onclick="todoList.toggleTodo(${todo.id})"></div>
            <span class="todo-text">${this.escapeHtml(todo.text)}</span>
            <button class="delete-btn" onclick="todoList.deleteTodo(${todo.id})" title="Delete todo">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3,6 5,6 21,6"></polyline>
                    <path d="M19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"></path>
                </svg>
            </button>
        `;
        
        return li;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const pending = total - completed;
        
        document.getElementById('total-todos').textContent = total;
        document.getElementById('completed-todos').textContent = completed;
        document.getElementById('pending-todos').textContent = pending;
    }

    toggleEmptyState() {
        const emptyState = document.getElementById('empty-state');
        const todoList = document.getElementById('todo-list');
        const hasTodos = this.todos.length > 0;
        
        if (hasTodos) {
            emptyState.style.display = 'none';
            todoList.style.display = 'block';
        } else {
            emptyState.style.display = 'block';
            todoList.style.display = 'none';
        }
    }

    saveToStorage() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }
}

// Add delete button styles
const deleteBtnStyles = `
    .delete-btn {
        background: none;
        border: none;
        color: #9ca3af;
        cursor: pointer;
        padding: 0.25rem;
        border-radius: 6px;
        transition: all 0.2s ease;
        flex-shrink: 0;
    }
    
    .delete-btn:hover {
        background: rgba(239, 68, 68, 0.1);
        color: #dc2626;
    }
`;

// Inject delete button styles
const style = document.createElement('style');
style.textContent = deleteBtnStyles;
document.head.appendChild(style);

// Initialize the todo list
const todoList = new TodoList();

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to add todo
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const input = document.getElementById('todo-input');
        if (document.activeElement === input) {
            document.getElementById('todo-form').dispatchEvent(new Event('submit'));
        }
    }
    
    // Escape to clear input
    if (e.key === 'Escape') {
        const input = document.getElementById('todo-input');
        input.value = '';
        input.blur();
    }
});

// Add some sample todos if none exist
if (todoList.todos.length === 0) {
    const sampleTodos = [
        { id: Date.now() - 3, text: 'Welcome to your new todo list!', completed: false, createdAt: new Date().toISOString() },
        { id: Date.now() - 2, text: 'Click the checkbox to mark as complete', completed: false, createdAt: new Date().toISOString() },
        { id: Date.now() - 1, text: 'Use the filters to organize your todos', completed: false, createdAt: new Date().toISOString() }
    ];
    
    todoList.todos = sampleTodos;
    todoList.saveToStorage();
    todoList.render();
    todoList.updateStats();
    todoList.toggleEmptyState();
}