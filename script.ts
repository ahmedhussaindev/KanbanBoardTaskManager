(function () {
    const addTaskBtn = document.getElementById("addTaskBtn") as HTMLButtonElement;
    const taskOverlay = document.getElementById("taskOverlay") as HTMLDivElement;
    const closeTaskBtn = document.getElementById("closeTaskBtn") as HTMLButtonElement;
    const cancelTaskBtn = document.getElementById("cancelTaskBtn") as HTMLButtonElement;
    const taskTitle = document.getElementById("taskTitle") as HTMLInputElement;
    const taskPriority = document.getElementById("taskPriority") as HTMLSelectElement;
    const taskDueDate = document.getElementById("taskDueDate") as HTMLInputElement;
    const taskDescription = document.getElementById("taskDescription") as HTMLTextAreaElement;
    const addTaskSubmitBtn = document.getElementById("addTaskSubmitBtn") as HTMLButtonElement;
    const todoTasks = document.getElementById("todoTasks") as HTMLDivElement;
    const todoEmpty = document.getElementById("todoEmpty") as HTMLDivElement;
    const titleError = document.getElementById("titleError") as HTMLParagraphElement;
    const progressTasks = document.getElementById("progressTasks") as HTMLDivElement;
    const progressEmpty = document.getElementById("progressEmpty") as HTMLDivElement;
    const completedTasks = document.getElementById("completedTasks") as HTMLDivElement;
    const completedEmpty = document.getElementById("completedEmpty") as HTMLDivElement;
    const todoCounter = document.getElementById("todoCounter") as HTMLSpanElement;
    const progressCounter = document.getElementById("progressCounter") as HTMLSpanElement;
    const completedCounter = document.getElementById("completedCounter") as HTMLSpanElement;

    addTaskBtn.addEventListener("click", () => {
        taskOverlay.classList.remove("d-none");
    });

    closeTaskBtn.addEventListener("click", () => {
        closeTaskForm();
    });
    cancelTaskBtn.addEventListener("click", () => {
        closeTaskForm();
    });

    interface Task {
        id: number;
        title: string;
        priority: string;
        dueDate: string;
        description: string;
        status: "todo" | "progress" | "completed";
        createdAt: number;
    }

    let tasks: Task[] = [];

    let storedTasks = localStorage.getItem("tasks");
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }

    addTaskSubmitBtn.addEventListener("click", () => {
        if (taskTitle.value.trim().length < 3) {
            taskTitle.classList.add("invalid");
            titleError.classList.remove("d-none");
            return;
        }
        else {
            taskTitle.classList.remove("invalid");
            titleError.classList.add("d-none");
        }
        if (selectedTaskId !== 0) {
            updateTask();
        }
        else {
            let newTask: Task = {
                id: tasks.length + 1,
                title: taskTitle.value,
                priority: taskPriority.value,
                dueDate: taskDueDate.value,
                description: taskDescription.value,
                status: "todo",
                createdAt: Date.now()
            };
            tasks.push(newTask);
            todoEmpty.classList.add("d-none");
            localStorage.setItem("tasks", JSON.stringify(tasks));
            displayTasks();
            closeTaskForm();
        }
    });

    taskTitle.addEventListener("input", () => {
        if (taskTitle.value.trim().length >= 3) {
            taskTitle.classList.remove("invalid");
            titleError.classList.add("d-none");
        }

    });

    //===============================================================
    //      ✨i have limited knowledge of the time function✨
    //    ✨so i did some research & got a little help from AI✨     
    //===============================================================
    function isDueSoon(date: string) {
        let today = new Date();
        let dueDate = new Date(date);
        let diff = dueDate.getTime() - today.getTime();
        let days = diff / (1000 * 60 * 60 * 24);

        return days <= 2 && days >= 0;
    }

    function getTime(time: number) {
        let now = Date.now();
        let diff = now - time;
        let minutes = Math.floor(diff / (1000 * 60));

        if (minutes < 1) {
            return "Just now";
        }
        if (minutes < 60) {
            return `${minutes} min ago`;
        }
        let hours = Math.floor(minutes / 60);
        if (hours < 24) {
            return `${hours} hour ago`;
        }
        let days = Math.floor(hours / 24);
        return `${days} day ago`;
    }
    //===============================================================

    function startTask(id: number) {
        for (let i = 0; i < tasks.length; i++) {
            if (tasks[i].id === id) {
                tasks[i].status = "progress";
                break;
            }
        }
        localStorage.setItem("tasks", JSON.stringify(tasks));
        displayTasks();
        displayProgressTasks();
        displayCompletedTasks();
    }
    (window as any).startTask = startTask;

    function displayProgressTasks() {

        progressTasks.innerHTML = "";

        let progressList = tasks.filter((task) => task.status === "progress");

        if (progressList.length === 0) {
            progressEmpty.classList.remove("d-none");
        }
        else {
            progressEmpty.classList.add("d-none");
        }

        progressCounter.innerText = progressList.length.toString();

        progressList.forEach((task) => {
            progressTasks.innerHTML += `
                <div class="task-card bg-white border rounded-4 p-3 mb-3 shadow-sm">
                    <div class="d-flex justify-content-between align-items-center mb-4">
                        <div class="d-flex align-items-center gap-2">
                            <span class="task-dot"></span>
                            <span class="fs-sm">#${task.id}</span>
                        </div>
                    <div class="d-flex gap-2">
                            <i onclick="editTask(${task.id})" class="edit-icon fa-solid fa-pen"></i>
                            <i onclick="deleteTask(${task.id})" class="remove-icon fa-solid fa-trash"></i>
                        </div>
                    </div>
                    <h4 class="fs-lg fw-semibold mb-2">${task.title}</h4>
                    <p class="fs-md text-secondary mb-3">${task.description}</p>
                    <div class="d-flex gap-2">
                        <span class="priority-badge fs-xs"><i class="fa-solid fa-circle fa-xs"></i> ${task.priority}</span>
                        ${isDueSoon(task.dueDate) ? `<span class="due-badge fs-xs">DUE SOON</span>` : ""}
                    </div>
                    <div class="d-flex align-items-center gap-3 mt-3">
                        <span class="date-text fs-sm"><i class="fa-regular fa-calendar me-1"></i>${task.dueDate}</span>
                        <span class="fs-sm text-secondary"><i class="fa-regular fa-clock me-1"></i>${getTime(task.createdAt)}</span>
                    </div>
                    <hr>
                    <div class="d-flex gap-2">
                        <button onclick="moveBack(${task.id})" class="todo-btn fs-sm"><i class="fa-solid fa-rotate-left me-1"></i>To Do</button>
                        <button onclick="completeTask(${task.id})" class="complete-btn fs-sm"><i class="fa-solid fa-check me-1"></i>Complete</button>
                    </div>
                </div>
            `;
        });
    }

    function moveBack(id: number) {
        for (let i = 0; i < tasks.length; i++) {
            if (tasks[i].id === id) {
                tasks[i].status = "todo";
                break;
            }
        }
        localStorage.setItem("tasks", JSON.stringify(tasks));
        displayTasks();
        displayProgressTasks();
        displayCompletedTasks();
    }
    (window as any).moveBack = moveBack;

    function completeTask(id: number) {
        for (let i = 0; i < tasks.length; i++) {
            if (tasks[i].id === id) {
                tasks[i].status = "completed";
                break;
            }
        }
        localStorage.setItem("tasks", JSON.stringify(tasks));
        displayTasks();
        displayProgressTasks();
        displayCompletedTasks();
    }
    (window as any).completeTask = completeTask;

    function displayCompletedTasks() {

        completedTasks.innerHTML = "";

        let completedList = tasks.filter((task) => task.status === "completed");
        if (completedList.length === 0) {
            completedEmpty.classList.remove("d-none");
        }
        else {
            completedEmpty.classList.add("d-none");
        }
        completedCounter.innerText = completedList.length.toString();

        completedList.forEach((task) => {

            completedTasks.innerHTML += `
                <div class="task-card bg-white border rounded-4 p-3 mb-3 shadow-sm">
                    <div class="d-flex justify-content-between align-items-center mb-4">
                        <div class="d-flex align-items-center gap-2">
                            <span class="task-dot"></span>
                            <span class="fs-sm">#${task.id}</span>
                        </div>
                        <div class="d-flex gap-2">
                            <i onclick="editTask(${task.id})" class="edit-icon fa-solid fa-pen"></i>
                            <i onclick="deleteTask(${task.id})" class="remove-icon fa-solid fa-trash"></i>
                        </div>
                    </div>
                    <h4 class="fs-lg fw-semibold mb-3 text-decoration-line-through">${task.title}</h4>
                    <p class="fs-md text-secondary mb-3">${task.description}</p>
                    <div class="d-flex gap-2">
                        <span class="priority-badge fs-xs"><i class="fa-solid fa-circle fa-xs"></i> ${task.priority}</span>
                        <span class="done fs-xs"><i class="fa-solid fa-check fa-xs bg-"></i> Done</span>
                    </div>
                    <div class="d-flex align-items-center gap-3 mt-3">
                        <span class="date-text fs-sm"><i class="fa-regular fa-calendar me-1"></i>${task.dueDate}</span>
                        <span class="fs-sm text-secondary"><i class="fa-regular fa-clock me-1"></i>${getTime(task.createdAt)}</span>
                    </div>
                    <hr>
                    <div class="d-flex gap-2">
                       <button onclick="moveBack(${task.id})" class="todo-btn fs-sm"><i class="fa-solid fa-rotate-left me-1"></i>To Do</button>
                       <button onclick="startTask(${task.id})" class="start-btn fs-sm"><i class="fa-solid fa-play me-1"></i>Start</button>
                    </div>
                </div>
            `;
        });
    }

    function displayTasks() {
        todoTasks.innerHTML = "";

        let todolist = tasks.filter((task) => task.status === "todo");

        if (todolist.length === 0) {
            todoEmpty.classList.remove("d-none");
        }
        else {
            todoEmpty.classList.add("d-none");
        }
        todoCounter.innerText = todolist.length.toString();

        todolist.forEach((task) => {
            if (task.status === "todo") {
                todoTasks.innerHTML += `
                    <div class="task-card bg-white border rounded-4 p-3 mb-3 shadow-sm">
                        <div class="d-flex justify-content-between align-items-center mb-4">
                            <div class="d-flex align-items-center gap-2">
                                <span class="task-dot"></span>
                                <span class="fs-sm">#${task.id}</span>
                            </div>
                            <div class="d-flex gap-2">
                                <i onclick="editTask(${task.id})" class="edit-icon fa-solid fa-pen"></i>
                                <i onclick="deleteTask(${task.id})" class="remove-icon fa-solid fa-trash"></i>
                            </div>
                        </div>
                        <h4 class="fs-lg fw-semibold mb-2">${task.title}</h4>
                        <p class="fs-md text-secondary mb-3">${task.description}</p>
                        <div class="d-flex gap-2">
                            <span class="priority-badge fs-xs"><i class="fa-solid fa-circle fa-xs"></i> ${task.priority}</span>
                            ${isDueSoon(task.dueDate) ? `<span class="due-badge fs-xs">DUE SOON</span>` : ""}
                        </div>
                        <div class="d-flex align-items-center gap-3 mt-3">
                            <span class="date-text fs-sm"><i class="fa-regular fa-calendar me-1"></i>${task.dueDate}</span>
                            <span class="fs-sm text-secondary"><i class="fa-regular fa-clock me-1"></i>${getTime(task.createdAt)}</span>
                        </div>
                        <hr>
                        <div class="d-flex gap-2">
                            <button onclick="startTask(${task.id})" class="start-btn fs-sm"><i class="fa-solid fa-play me-1"></i>Start</button>
                            <button onclick="completeTask(${task.id})" class="complete-btn fs-sm"><i class="fa-solid fa-check me-1"></i>Complete</button>
                        </div>
                    </div>
                `;
            }
        });
    }
    displayTasks();
    displayProgressTasks();
    displayCompletedTasks();

    function closeTaskForm() {
        taskOverlay.classList.add("d-none");
        taskTitle.value = "";
        taskPriority.value = "Medium";
        taskDueDate.value = "";
        taskDescription.value = "";
        taskTitle.classList.remove("invalid");
        titleError.classList.add("d-none");
    }

    function deleteTask(id: number) {
        for (let i = 0; i < tasks.length; i++) {
            if (tasks[i].id === id) {
                tasks.splice(i, 1);
                break;
            }
        }
        localStorage.setItem("tasks", JSON.stringify(tasks));
        displayTasks();
        displayProgressTasks();
        displayCompletedTasks();
    }
    (window as any).deleteTask = deleteTask;

    let selectedTaskId: number = 0;
    function editTask(id: number) {
        let task: Task | undefined;
        for (let i = 0; i < tasks.length; i++) {
            if (tasks[i].id === id) {
                task = tasks[i];
                break;
            }
        }
        if (task) {
            selectedTaskId = id;
            taskTitle.value = task.title;
            taskPriority.value = task.priority;
            taskDueDate.value = task.dueDate;
            taskDescription.value = task.description;
            taskOverlay.classList.remove("d-none");
            addTaskSubmitBtn.innerHTML = "Save Changes";
        }
    }
    (window as any).editTask = editTask;

    function updateTask() {
        for (let i = 0; i < tasks.length; i++) {
            if (tasks[i].id === selectedTaskId) {
                tasks[i].title = taskTitle.value;
                tasks[i].priority = taskPriority.value;
                tasks[i].dueDate = taskDueDate.value;
                tasks[i].description = taskDescription.value;
                break;
            }
        }
        localStorage.setItem("tasks", JSON.stringify(tasks));
        displayTasks();
        displayProgressTasks();
        displayCompletedTasks();
        closeTaskForm();
    }
})();
