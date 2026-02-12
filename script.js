document.addEventListener("DOMContentLoaded", function () {

    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    let currentFilter = "all";

    const taskList = document.getElementById("taskList");
    const taskForm = document.getElementById("taskForm");

    document.getElementById("toggleFormBtn")
        .addEventListener("click", () => {
            taskForm.style.display =
                taskForm.style.display === "flex" ? "none" : "flex";
        });

    document.getElementById("addTaskBtn")
        .addEventListener("click", addTask);

    document.getElementById("searchBar")
        .addEventListener("input", searchTask);

    document.querySelectorAll(".filters p")
        .forEach(item => {
            item.addEventListener("click", () => {
                currentFilter = item.dataset.filter;
                renderTasks();
            });
        });

    function saveTasks() {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    }

    function addTask() {
        const text = document.getElementById("taskInput").value.trim();
        const time = document.getElementById("taskTime").value;
        const priority = document.getElementById("priority").value;

        if (!text) return alert("Enter task!");

        tasks.push({
            id: Date.now(),
            text: text,
            time: time || null,
            priority: priority,
            completed: false
        });

        document.getElementById("taskInput").value = "";
        document.getElementById("taskTime").value = "";

        saveTasks();
        renderTasks();
    }

    function renderTasks() {
        taskList.innerHTML = "";

        let filtered = tasks;

        if (currentFilter === "completed")
            filtered = tasks.filter(t => t.completed);

        if (currentFilter === "pending")
            filtered = tasks.filter(t => !t.completed);

        filtered.forEach(task => {

            const div = document.createElement("div");
            div.className = `task-card ${task.completed ? "completed" : ""}`;

            let deadlineHTML = "";

            if (task.time) {
                deadlineHTML = `
                    <div class="deadline-text">
                        Due ${formatDate(task.time)}
                    </div>
                    <div class="countdown">
                        ${getCountdown(task.time)}
                    </div>
                `;
            }

            div.innerHTML = `
                <div class="task-header">
                    <h4>${task.text}</h4>
                </div>

                <div class="task-meta">
                    <span class="priority-dot ${task.priority}"></span>
                    <span>${capitalize(task.priority)}</span>
                </div>

                ${deadlineHTML}

                <div class="task-actions">
                    <button onclick="toggleComplete(${task.id})">✔</button>
                    <button onclick="deleteTask(${task.id})">🗑</button>
                </div>
            `;

            taskList.appendChild(div);
        });

        updateStats();
    }

    window.deleteTask = function (id) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
    };

    window.toggleComplete = function (id) {
        const task = tasks.find(t => t.id === id);
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    };

    function searchTask(e) {
        const value = e.target.value.toLowerCase();
        const cards = document.querySelectorAll(".task-card");

        cards.forEach(card => {
            card.style.display =
                card.innerText.toLowerCase().includes(value)
                    ? "block"
                    : "none";
        });
    }

    function updateStats() {
        document.getElementById("totalTasks").innerText = tasks.length;
        document.getElementById("completedTasks").innerText =
            tasks.filter(t => t.completed).length;
        document.getElementById("pendingTasks").innerText =
            tasks.filter(t => !t.completed).length;
    }

    function formatDate(time) {
        const date = new Date(time);
        return date.toLocaleDateString(undefined, {
            day: '2-digit',
            month: 'short'
        }) + " · " +
        date.toLocaleTimeString(undefined, {
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function getCountdown(taskTime) {
        const now = new Date();
        const deadline = new Date(taskTime);
        const diff = deadline - now;

        if (diff <= 0) return "Deadline passed";

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        return `${hours}h ${minutes}m left`;
    }

    function capitalize(word) {
        return word.charAt(0).toUpperCase() + word.slice(1);
    }

    renderTasks();
});
