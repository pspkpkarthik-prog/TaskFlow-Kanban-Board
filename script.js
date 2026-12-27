// TaskFlow - Week 2
// Add, Move and Delete Tasks

// Store all tasks in an array
let tasks = [
    { id: 1, title: "Learn HTML Basics", priority: "high", status: "todo" },
    { id: 2, title: "Practice CSS", priority: "medium", status: "todo" },
    { id: 3, title: "Build Portfolio Website", priority: "high", status: "doing" },
    { id: 4, title: "Learn Git & GitHub", priority: "low", status: "doing" },
    { id: 5, title: "Create Project Folder", priority: "low", status: "done" },
    { id: 6, title: "Install VS Code", priority: "medium", status: "done" }
];

// Column status order
const statuses = ["todo", "doing", "done"];

// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");
const board = document.getElementById("board");

// Display all tasks
function render() {

    // Clear all columns
    statuses.forEach(status => {
        document.getElementById(status + "List").innerHTML = "";
    });

    // Display each task
    tasks.forEach(task => {

        const card = document.createElement("div");
        card.className = "task-card";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const priority = document.createElement("span");
        priority.className = "priority priority-" + task.priority;
        priority.textContent =
            task.priority.charAt(0).toUpperCase() + task.priority.slice(1);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const currentIndex = statuses.indexOf(task.status);

        // Move left button
        if (currentIndex > 0) {
            const leftBtn = document.createElement("button");
            leftBtn.textContent = "← Move Left";
            leftBtn.className = "move-btn";
            leftBtn.dataset.action = "left";
            leftBtn.dataset.id = task.id;
            actions.appendChild(leftBtn);
        }

        // Move right button
        if (currentIndex < statuses.length - 1) {
            const rightBtn = document.createElement("button");
            rightBtn.textContent = "Move Right →";
            rightBtn.className = "move-btn";
            rightBtn.dataset.action = "right";
            rightBtn.dataset.id = task.id;
            actions.appendChild(rightBtn);
        }

        // Delete button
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

    // Update column counts
    statuses.forEach(status => {
        const count = tasks.filter(task => task.status === status).length;
        document.getElementById(status + "Count").textContent = "(" + count + ")";
    });
}

// Add a new task
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();

    if (title === "") {
        alert("Please enter a task title!");
        return;
    }

    const newTask = {
        id: Date.now(),
        title: title,
        priority: taskPriority.value,
        status: "todo"
    };

    tasks.push(newTask);

    taskForm.reset();

    render();
});

// Move and delete tasks using event delegation
board.addEventListener("click", function(event) {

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

    render();
});

// Initial display
render();

console.log("TaskFlow Week 2 Loaded Successfully!");