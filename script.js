
// TaskFlow - Week 3
// Saving Tasks, Importing Starter Data and Search

const STORAGE_KEY = "taskflow_tasks";

// Default tasks for first-time users
const defaultTasks = [
    { id: 1, title: "Learn HTML Basics", priority: "high", status: "todo" },
    { id: 2, title: "Practice CSS", priority: "medium", status: "todo" },
    { id: 3, title: "Build Portfolio Website", priority: "high", status: "doing" },
    { id: 4, title: "Learn Git & GitHub", priority: "low", status: "doing" },
    { id: 5, title: "Create Project Folder", priority: "low", status: "done" },
    { id: 6, title: "Install VS Code", priority: "medium", status: "done" }
];

// Load saved tasks
function loadTasks() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved === null ? [...defaultTasks] : JSON.parse(saved);
    } catch (error) {
        console.error("Error loading tasks:", error);
        return [...defaultTasks];
    }
}

let tasks = loadTasks();

const statuses = ["todo", "doing", "done"];

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");
const board = document.getElementById("board");

// Save tasks to localStorage
function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error("Unable to save tasks:", error);
    }
}

// Create Week 3 search and import controls
const toolbar = document.createElement("div");
toolbar.style.margin = "15px 0";
toolbar.style.display = "flex";
toolbar.style.gap = "10px";
toolbar.style.flexWrap = "wrap";

const searchInput = document.createElement("input");
searchInput.type = "text";
searchInput.placeholder = "Search tasks...";
searchInput.style.padding = "10px";
searchInput.style.borderRadius = "6px";

const importButton = document.createElement("button");
importButton.textContent = "Import Sample Tasks";
importButton.style.padding = "10px";
importButton.style.cursor = "pointer";

const message = document.createElement("p");
message.style.marginTop = "10px";

toolbar.appendChild(searchInput);
toolbar.appendChild(importButton);
toolbar.appendChild(message);

taskForm.insertAdjacentElement("afterend", toolbar);

// Search tasks
let searchText = "";

searchInput.addEventListener("input", function () {
    searchText = searchInput.value.toLowerCase();
    render();
});

// Display tasks
function render() {

    statuses.forEach(status => {
        document.getElementById(status + "List").innerHTML = "";
    });

    const filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchText)
    );

    filteredTasks.forEach(task => {

        const card = document.createElement("div");
        card.className = "task-card";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const priority = document.createElement("span");
        priority.className = "priority priority-" + task.priority;
        priority.textContent =
            task.priority.charAt(0).toUpperCase() +
            task.priority.slice(1);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const currentIndex = statuses.indexOf(task.status);

        if (currentIndex > 0) {
            const leftBtn = document.createElement("button");
            leftBtn.textContent = "← Move Left";
            leftBtn.className = "move-btn";
            leftBtn.dataset.action = "left";
            leftBtn.dataset.id = task.id;
            actions.appendChild(leftBtn);
        }

        if (currentIndex < statuses.length - 1) {
            const rightBtn = document.createElement("button");
            rightBtn.textContent = "Move Right →";
            rightBtn.className = "move-btn";
            rightBtn.dataset.action = "right";
            rightBtn.dataset.id = task.id;
            actions.appendChild(rightBtn);
        }

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.dataset.action = "delete";
        deleteBtn.dataset.id = task.id;

        actions.appendChild(deleteBtn);

        card.appendChild(title);
        card.appendChild(priority);
        card.appendChild(actions);

        document.getElementById(task.status + "List").appendChild(card);
    });

    // Update total task counts
    statuses.forEach(status => {
        const count = tasks.filter(
            task => task.status === status
        ).length;

        document.getElementById(status + "Count").textContent =
            "(" + count + ")";
    });
}

// Add new task
taskForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const title = taskTitle.value.trim();

    if (title === "") {
        alert("Please enter a task title!");
        return;
    }

    tasks.push({
        id: Date.now(),
        title: title,
        priority: taskPriority.value,
        status: "todo"
    });

    saveTasks();
    taskForm.reset();
    render();
});

// Move and delete tasks
board.addEventListener("click", function (event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    if (action === "left") {
        const index = statuses.indexOf(task.status);

        if (index > 0) {
            task.status = statuses[index - 1];
        }
    }

    else if (action === "right") {
        const index = statuses.indexOf(task.status);

        if (index < statuses.length - 1) {
            task.status = statuses[index + 1];
        }
    }

    else if (action === "delete") {

        if (confirm("Are you sure you want to delete this task?")) {
            tasks = tasks.filter(task => task.id !== id);
        } else {
            return;
        }
    }

    saveTasks();
    render();
});

// Import sample tasks from API
importButton.addEventListener("click", async function () {

    importButton.disabled = true;
    importButton.textContent = "Importing...";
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

        message.textContent = "5 sample tasks imported successfully!";

    } catch (error) {
        console.error("Import error:", error);
        message.textContent =
            "Unable to import tasks. Please check your internet connection.";
    }

    finally {
        importButton.disabled = false;
        importButton.textContent = "Import Sample Tasks";
    }
});

// Save default tasks on first visit
if (localStorage.getItem(STORAGE_KEY) === null) {
    saveTasks();
}

// Initial display
render();

console.log("TaskFlow Week 3 Loaded Successfully!");
