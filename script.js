
// ===================================
// STUDYSYNC - STUDENT PRODUCTIVITY
// ===================================

// HTML elements
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskSubject = document.getElementById("task-subject");
const taskPriority = document.getElementById("task-priority");
const taskDate = document.getElementById("task-date");
const taskList = document.getElementById("task-list");

// Load saved tasks
function loadTasks() {
    try {
        const saved = JSON.parse(localStorage.getItem("studyTasks"));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

let tasks = loadTasks();
let currentFilter = "all";

// Save tasks
function saveTasks() {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
}

// Display today's date
document.getElementById("today-date").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Set default task date to today
taskDate.value = new Date().toISOString().split("T")[0];

// Add new task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title || !taskDate.value) return;

    const task = {
        id: Date.now() + Math.random(),
        title: title,
        subject: taskSubject.value,
        priority: taskPriority.value,
        date: taskDate.value,
        completed: false
    };

    tasks.push(task);

    saveTasks();
    updateDashboard();

    taskForm.reset();
    taskDate.value = new Date().toISOString().split("T")[0];
});

// Display tasks
function displayTasks() {

    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "pending") {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    if (filteredTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty">No tasks found.</p>';
        return;
    }

    filteredTasks.slice().reverse().forEach(task => {

        const item = document.createElement("div");
        item.className = "task-item";

        if (task.completed) {
            item.classList.add("completed");
        }

        const left = document.createElement("div");
        left.className = "task-left";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.style.width = "18px";

        checkbox.addEventListener("change", function() {
            toggleTask(task.id);
        });

        const details = document.createElement("div");
        details.className = "task-details";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const info = document.createElement("p");
        info.textContent =
            task.subject + " | Due: " + task.date;

        const priority = document.createElement("span");
        priority.className = "priority " + task.priority;
        priority.textContent = task.priority;

        details.appendChild(title);
        details.appendChild(info);
        details.appendChild(priority);

        left.appendChild(checkbox);
        left.appendChild(details);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        actions.appendChild(deleteButton);

        item.appendChild(left);
        item.appendChild(actions);

        taskList.appendChild(item);

    });
}

// Complete or uncomplete task
function toggleTask(id) {

    tasks = tasks.map(task => {
        if (task.id === id) {
            return {...task, completed: !task.completed};
        }
        return task;
    });

    saveTasks();
    updateDashboard();
}

// Delete task
function deleteTask(id) {

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    updateDashboard();
}

// Update dashboard statistics
function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    const rate = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("total-tasks").textContent = total;

    document.getElementById("completed-tasks").textContent = completed;

    document.getElementById("pending-tasks").textContent = pending;

    document.getElementById("completion-rate").textContent = rate + "%";

    displayTasks();
}

// Task filters
document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", function() {

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        displayTasks();

    });

});


// ===================================
// STUDY TIMETABLE
// ===================================

const scheduleForm = document.getElementById("schedule-form");
const scheduleList = document.getElementById("schedule-list");

function loadSchedule() {
    try {
        const saved = JSON.parse(localStorage.getItem("studySchedule"));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

let schedules = loadSchedule();

function saveSchedule() {
    localStorage.setItem("studySchedule", JSON.stringify(schedules));
}

function displaySchedule() {

    scheduleList.innerHTML = "";

    if (schedules.length === 0) {
        scheduleList.innerHTML =
            '<p class="empty">No study sessions added.</p>';
        return;
    }

    schedules.slice().sort((a, b) => a.time.localeCompare(b.time))
        .forEach((schedule, index) => {

        const item = document.createElement("div");
        item.className = "schedule-item";

        const subject = document.createElement("h3");
        subject.textContent = schedule.subject;

        const time = document.createElement("span");
        time.textContent = schedule.time;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            schedules = schedules.filter(s => s.id !== schedule.id);
            saveSchedule();
            displaySchedule();
        });

        item.appendChild(subject);
        item.appendChild(time);
        item.appendChild(deleteButton);

        scheduleList.appendChild(item);

    });
}

scheduleForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const subject = document.getElementById("schedule-subject").value.trim();
    const time = document.getElementById("schedule-time").value;

    if (!subject || !time) return;

    schedules.push({
        id: Date.now() + Math.random(),
        subject: subject,
        time: time
    });

    saveSchedule();
    displaySchedule();

    scheduleForm.reset();

});


// ===================================
// POMODORO FOCUS TIMER
// ===================================

let timeLeft = 25 * 60;
let timerInterval = null;

const timerDisplay = document.getElementById("timer-display");
const timerMessage = document.getElementById("timer-message");

function updateTimerDisplay() {

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");

}

document.getElementById("start-timer").addEventListener("click", function() {

    if (timerInterval !== null) return;

    timerMessage.textContent = "Stay focused. You've got this!";

    timerInterval = setInterval(function() {

        if (timeLeft > 0) {

            timeLeft--;
            updateTimerDisplay();

        } else {

            clearInterval(timerInterval);
            timerInterval = null;

            timerMessage.textContent =
                "Great work! Your focus session is complete.";

            alert("Focus session completed! Take a break.");

        }

    }, 1000);

});

document.getElementById("pause-timer").addEventListener("click", function() {

    clearInterval(timerInterval);
    timerInterval = null;

    timerMessage.textContent = "Timer paused. Resume when ready.";

});

document.getElementById("reset-timer").addEventListener("click", function() {

    clearInterval(timerInterval);
    timerInterval = null;

    timeLeft = 25 * 60;

    updateTimerDisplay();

    timerMessage.textContent =
        "Time to focus on your studies!";

});


// ===================================
// INITIALIZE WEBSITE
// ===================================

updateDashboard();
displaySchedule();
updateTimerDisplay();
