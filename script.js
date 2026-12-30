
/* ==========================================
   TASKFLOW PRO - COMPLETE WEEK 4 JAVASCRIPT
   Features:
   Add, Delete, Search, Import, Drag & Drop,
   LocalStorage, Keyboard Accessibility
========================================== */

const STORAGE_KEY = "taskflow_tasks";

// ==========================================
// 1. DEFAULT TASKS
// ==========================================

const defaultTasks = [
    { id: 1, title: "Learn HTML Basics", priority: "high", status: "todo" },
    { id: 2, title: "Practice CSS", priority: "medium", status: "todo" },
    { id: 3, title: "Build Portfolio Website", priority: "high", status: "doing" },
    { id: 4, title: "Learn Git & GitHub", priority: "low", status: "doing" },
    { id: 5, title: "Create Project Folder", priority: "low", status: "done" },
    { id: 6, title: "Install VS Code", priority: "medium", status: "done" }
];

const statuses = ["todo", "doing", "done"];

// ==========================================
// 2. LOAD AND SAVE TASKS
// ==========================================

function loadTasks() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved === null) {
            return [...defaultTasks];
        }

        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
            return [...defaultTasks];
        }

        return parsed.filter(task =>
            task &&
            Number.isFinite(Number(task.id)) &&
            typeof task.title === "string" &&
            ["low", "medium", "high"].includes(task.priority) &&
            statuses.includes(task.status)
        );

    } catch (error) {
        console.error("Loading error:", error);
        return [...defaultTasks];
    }
}

let tasks = loadTasks();

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error("Saving error:", error);
        alert("Unable to save tasks. Check your browser storage.");
    }
}

// ==========================================
// 3. HTML ELEMENTS
// ==========================================

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");
const board = document.getElementById("board");

// Check required elements
if (!taskForm || !taskTitle || !taskPriority || !board) {
    throw new Error("TaskFlow HTML elements are missing.");
}

// ==========================================
// 4. SEARCH AND IMPORT TOOLBAR
// ==========================================

const toolbar = document.createElement("div");
toolbar.className = "toolbar";

const searchInput = document.createElement("input");

searchInput.type = "search";
searchInput.placeholder = "🔍 Search your tasks...";
searchInput.setAttribute("aria-label", "Search tasks");

const importButton = document.createElement("button");

importButton.type = "button";
importButton.innerHTML =
    '<i class="fa-solid fa-cloud-arrow-down"></i> Import Sample Tasks';

const message = document.createElement("p");
message.setAttribute("aria-live", "polite");

toolbar.appendChild(searchInput);
toolbar.appendChild(importButton);
toolbar.appendChild(message);

taskForm.insertAdjacentElement("afterend", toolbar);

let searchText = "";

// ==========================================
// 5. SEARCH TASKS
// ==========================================

searchInput.addEventListener("input", function () {

    searchText = searchInput.value
        .toLowerCase()
        .trim();

    render();

});

// ==========================================
// 6. DISPLAY TASKS
// ==========================================

function render() {

    // Clear all columns
    statuses.forEach(status => {

        document.getElementById(status + "List").innerHTML = "";

    });

    // Filter tasks
    const filteredTasks = tasks.filter(task =>

        task.title.toLowerCase().includes(searchText)

    );

    // Display cards
    filteredTasks.forEach(task => {

        const card = document.createElement("div");

        card.className = "task-card";
        card.draggable = true;
        card.dataset.id = task.id;
        card.tabIndex = 0;

        card.setAttribute(
            "aria-label",
            task.title + ", draggable task"
        );

        // Task title
        const title = document.createElement("h3");

        title.textContent = task.title;

        // Priority badge
        const priority = document.createElement("span");

        priority.className = "priority priority-" + task.priority;

        priority.textContent =
            task.priority.charAt(0).toUpperCase() +
            task.priority.slice(1);

        // Action buttons
        const actions = document.createElement("div");

        actions.className = "task-actions";

        const currentIndex = statuses.indexOf(task.status);

        // Move left
        if (currentIndex > 0) {

            const leftBtn = document.createElement("button");

            leftBtn.type = "button";
            leftBtn.innerHTML =
                '<i class="fa-solid fa-arrow-left"></i> Move Left';

            leftBtn.className = "move-btn";
            leftBtn.dataset.action = "left";
            leftBtn.dataset.id = task.id;

            actions.appendChild(leftBtn);

        }

        // Move right
        if (currentIndex < statuses.length - 1) {

            const rightBtn = document.createElement("button");

            rightBtn.type = "button";
            rightBtn.innerHTML =
                'Move Right <i class="fa-solid fa-arrow-right"></i>';

            rightBtn.className = "move-btn";
            rightBtn.dataset.action = "right";
            rightBtn.dataset.id = task.id;

            actions.appendChild(rightBtn);

        }

        // Delete button
        const deleteBtn = document.createElement("button");

        deleteBtn.type = "button";
        deleteBtn.innerHTML =
            '<i class="fa-solid fa-trash"></i> Delete';

        deleteBtn.className = "delete-btn";
        deleteBtn.dataset.action = "delete";
        deleteBtn.dataset.id = task.id;

        actions.appendChild(deleteBtn);

        // Add card content
        card.appendChild(title);
        card.appendChild(priority);
        card.appendChild(actions);

        // Add card to correct column
        document.getElementById(task.status + "List")
            .appendChild(card);

    });

    // Show empty column messages
    statuses.forEach(status => {

        const list = document.getElementById(status + "List");

        if (list.children.length === 0) {

            const empty = document.createElement("p");

            empty.className = "empty-message";

            empty.textContent = searchText
                ? "No matching tasks found."
                : "No tasks here yet. Drop a task here!";

            list.appendChild(empty);

        }

    });

    // Update counts
    statuses.forEach(status => {

        const count = tasks.filter(
            task => task.status === status
        ).length;

        document.getElementById(status + "Count")
            .textContent = count;

    });

}

// ==========================================
// 7. ADD NEW TASK
// ==========================================

taskForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) {

        alert("Please enter a task title!");

        taskTitle.focus();

        return;

    }

    const newTask = {

        id: Date.now(),
        title: title,
        priority: taskPriority.value,
        status: "todo"

    };

    tasks.push(newTask);

    saveTasks();

    // Clear search to show new task
    searchInput.value = "";
    searchText = "";

    taskForm.reset();

    render();

    taskTitle.focus();

});

// ==========================================
// 8. MOVE AND DELETE TASKS
// ==========================================

board.addEventListener("click", function (event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    const action = button.dataset.action;

    const task = tasks.find(item => item.id === id);

    if (!task) return;

    const index = statuses.indexOf(task.status);

    // Move left
    if (action === "left") {

        if (index > 0) {

            task.status = statuses[index - 1];

        }

    }

    // Move right
    else if (action === "right") {

        if (index < statuses.length - 1) {

            task.status = statuses[index + 1];

        }

    }

    // Delete task
    else if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        tasks = tasks.filter(item => item.id !== id);

    }

    saveTasks();

    render();

});

// ==========================================
// 9. KEYBOARD ACCESSIBILITY
// ==========================================

board.addEventListener("keydown", function (event) {

    const card = event.target.closest(".task-card");

    if (!card) return;

    // Alt + ArrowRight = Move right
    // Alt + ArrowLeft = Move left

    if (event.altKey && event.key === "ArrowRight") {

        event.preventDefault();

        const task = tasks.find(
            item => item.id === Number(card.dataset.id)
        );

        if (!task) return;

        const index = statuses.indexOf(task.status);

        if (index < statuses.length - 1) {

            task.status = statuses[index + 1];

            saveTasks();

            render();

        }

    }

    else if (event.altKey && event.key === "ArrowLeft") {

        event.preventDefault();

        const task = tasks.find(
            item => item.id === Number(card.dataset.id)
        );

        if (!task) return;

        const index = statuses.indexOf(task.status);

        if (index > 0) {

            task.status = statuses[index - 1];

            saveTasks();

            render();

        }

    }

});

// ==========================================
// 10. WEEK 4 DRAG AND DROP
// ==========================================

let draggedTaskId = null;

// START DRAGGING
board.addEventListener("dragstart", function (event) {

    const card = event.target.closest(".task-card");

    if (!card) return;

    draggedTaskId = card.dataset.id;

    event.dataTransfer.setData(
        "text/plain",
        draggedTaskId
    );

    event.dataTransfer.effectAllowed = "move";

    card.classList.add("dragging");

});

// DRAG OVER COLUMN
board.addEventListener("dragover", function (event) {

    const column = event.target.closest(".column");

    if (!column || draggedTaskId === null) return;

    event.preventDefault();

    event.dataTransfer.dropEffect = "move";

    // Remove previous highlight
    document.querySelectorAll(".column.drag-over")
        .forEach(item => {

            if (item !== column) {

                item.classList.remove("drag-over");

            }

        });

    // Highlight current column
    column.classList.add("drag-over");

});

// LEAVE COLUMN
board.addEventListener("dragleave", function (event) {

    const column = event.target.closest(".column");

    if (!column) return;

    if (!column.contains(event.relatedTarget)) {

        column.classList.remove("drag-over");

    }

});

// DROP TASK
board.addEventListener("drop", function (event) {

    const column = event.target.closest(".column");

    if (!column) return;

    event.preventDefault();

    const id = Number(
        event.dataTransfer.getData("text/plain") ||
        draggedTaskId
    );

    const task = tasks.find(item => item.id === id);

    const newStatus = column.dataset.status;

    if (task && statuses.includes(newStatus)) {

        task.status = newStatus;

        saveTasks();

        render();

    }

    // Remove highlight
    document.querySelectorAll(".column")
        .forEach(item => {

            item.classList.remove("drag-over");

        });

});

// FINISH DRAGGING
board.addEventListener("dragend", function () {

    draggedTaskId = null;

    document.querySelectorAll(".dragging")
        .forEach(card => {

            card.classList.remove("dragging");

        });

    document.querySelectorAll(".column.drag-over")
        .forEach(column => {

            column.classList.remove("drag-over");

        });

});

// ==========================================
// 11. IMPORT SAMPLE TASKS FROM API
// ==========================================

importButton.addEventListener("click", async function () {

    importButton.disabled = true;

    importButton.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Importing...';

    message.textContent = "";

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {

            throw new Error("Failed to fetch tasks");

        }

        const data = await response.json();

        const newTasks = data.map(item => ({

            id: Date.now() + item.id,

            title: item.title,

            priority: "medium",

            status: item.completed ? "done" : "todo"

        }));

        tasks.push(...newTasks);

        saveTasks();

        render();

        message.textContent =
            "5 sample tasks imported successfully!";

    }

    catch (error) {

        console.error("Import error:", error);

        message.textContent =
            "Unable to import tasks. Check your internet connection.";

    }

    finally {

        importButton.disabled = false;

        importButton.innerHTML =
            '<i class="fa-solid fa-cloud-arrow-down"></i> Import Sample Tasks';

    }

});

// ==========================================
// 12. INITIALIZE APPLICATION
// ==========================================

if (localStorage.getItem(STORAGE_KEY) === null) {

    saveTasks();

}

render();

console.log(
    "TaskFlow Pro - Week 4 Loaded Successfully!"
);
