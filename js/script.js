document.addEventListener("DOMContentLoaded", () => {
    // === ELEMEN DOM ===
    const taskForm = document.getElementById("task-form");
    const taskInput = document.getElementById("task-input");
    const dateInput = document.getElementById("date-input");
    const taskList = document.getElementById("task-list");
    const filterTasks = document.getElementById("filter-tasks");

    // === EVENT LISTENERS ===
    taskForm.addEventListener("submit", addTask);
    taskList.addEventListener("click", manageTask);
    filterTasks.addEventListener("change", filterTaskList);
    
    // Muat tugas dari localStorage saat halaman pertama kali dibuka
    loadTasksFromStorage();

    // === FUNGSI-FUNGSI ===

    function addTask(e) {
        e.preventDefault();
        const taskText = taskInput.value.trim();
        const taskDate = dateInput.value;

        if (!taskText) {
            alert("Nama tugas tidak boleh kosong.");
            return;
        }

        const task = {
            id: Date.now(),
            text: taskText,
            date: taskDate,
            completed: false,
        };

        createTaskElement(task);
        saveTaskToStorage(task);

        taskForm.reset();
        taskInput.focus();
    }

    /**
     * Membuat elemen <li> untuk tugas dengan struktur kolom baru.
     */
    function createTaskElement(task) {
        const li = document.createElement("li");
        li.className = "task-item";
        li.dataset.id = task.id;

        const isCompleted = task.completed;
        if (isCompleted) {
            li.classList.add("completed");
        }

        const formattedDate = task.date 
            ? new Date(task.date).toLocaleDateString("id-ID", { day: 'numeric', month: 'short', year: 'numeric' })
            : 'No Date';
        
        const statusText = isCompleted ? 'Completed' : 'Incomplete';
        const statusClass = isCompleted ? 'status-completed' : 'status-incomplete';

        li.innerHTML = `
            <div class="task-details">
                <p class="task-text">${task.text}</p>
            </div>
            <div class="task-date-col">${formattedDate}</div>
            <div class="task-status-col">
                <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
            <div class="task-actions">
                <button class="action-btn complete-btn" title="Mark as complete"><i class="fas fa-check"></i></button>
                <button class="action-btn delete-btn" title="Delete task"><i class="fas fa-trash"></i></button>
            </div>
        `;
        taskList.appendChild(li);
    }
    
    /**
     * Mengelola aksi hapus atau tandai selesai, serta memperbarui status badge.
     */
    function manageTask(e) {
        const item = e.target.closest(".action-btn");
        if (!item) return;

        const taskItem = item.closest(".task-item");
        const taskId = Number(taskItem.dataset.id);
        
        if (item.classList.contains("delete-btn")) {
            taskItem.remove();
            removeTaskFromStorage(taskId);
        } else if (item.classList.contains("complete-btn")) {
            taskItem.classList.toggle("completed");
            
            // Update status badge
            const statusBadge = taskItem.querySelector('.status-badge');
            const isCompleted = taskItem.classList.contains("completed");
            
            statusBadge.textContent = isCompleted ? 'Completed' : 'Incomplete';
            statusBadge.className = `status-badge ${isCompleted ? 'status-completed' : 'status-incomplete'}`;
            
            toggleTaskCompletionInStorage(taskId);
        }
    }

    function filterTaskList() {
        const filterValue = filterTasks.value;
        const tasks = taskList.querySelectorAll(".task-item");

        tasks.forEach(task => {
            switch (filterValue) {
                case "all":
                    task.style.display = "flex";
                    break;
                case "completed":
                    task.style.display = task.classList.contains("completed") ? "flex" : "none";
                    break;
                case "incomplete":
                    task.style.display = !task.classList.contains("completed") ? "flex" : "none";
                    break;
            }
        });
    }

    // === FUNGSI LOCAL STORAGE (Tidak ada perubahan) ===

    function getTasksFromStorage() {
        return JSON.parse(localStorage.getItem("tasks")) || [];
    }
    function saveTaskToStorage(task) {
        const tasks = getTasksFromStorage();
        tasks.push(task);
        localStorage.setItem("tasks", JSON.stringify(tasks));
    }
    function loadTasksFromStorage() {
        const tasks = getTasksFromStorage();
        tasks.forEach(task => createTaskElement(task));
    }
    function removeTaskFromStorage(id) {
        let tasks = getTasksFromStorage();
        tasks = tasks.filter(task => task.id !== id);
        localStorage.setItem("tasks", JSON.stringify(tasks));
    }
    function toggleTaskCompletionInStorage(id) {
        let tasks = getTasksFromStorage();
        const task = tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            localStorage.setItem("tasks", JSON.stringify(tasks));
        }
    }
});