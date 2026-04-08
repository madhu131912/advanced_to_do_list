// ==========================
// GLOBAL STATE
// ==========================
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let user = JSON.parse(localStorage.getItem("user")) || null;

// ==========================
// SECTION SWITCH (index.html)
// ==========================
function showSection(id) {
  document.querySelectorAll(".section").forEach(sec => sec.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

// ==========================
// PAGE SWITCH (app.html)
// ==========================
function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");

  // highlight sidebar active
  document.querySelectorAll(".sidebar ul li").forEach(li => li.classList.remove("active"));
  event.target.classList.add("active");
}

// ==========================
// AUTH SYSTEM (FAKE BACKEND)
// ==========================
function signup() {
  let name = document.querySelector("#signup input[placeholder='Name']").value;
  let email = document.querySelector("#signup input[placeholder='Email']").value;
  let password = document.querySelector("#signup input[placeholder='Password']").value;

  if (!name || !email || !password) {
    showToast("Fill all fields ❌");
    return;
  }

  user = { name, email, password };
  localStorage.setItem("user", JSON.stringify(user));

  showToast("Signup successful 🎉");
  showSection("login");
}

function login() {
  let email = document.querySelector("#login input[placeholder='Email']").value;
  let password = document.querySelector("#login input[placeholder='Password']").value;

  if (user && user.email === email && user.password === password) {
    showToast("Login successful ✅");
    setTimeout(() => {
      window.location.href = "app.html";
    }, 800);
  } else {
    showToast("Invalid credentials ❌");
  }
}

// ==========================
// TASK SYSTEM
// ==========================
function addTask() {
  let input = document.getElementById("taskInput");
  let text = input.value.trim();

  if (!text) {
    showToast("Enter task ❗");
    return;
  }

  let task = {
    id: Date.now(),
    text,
    completed: false,
    category: "General",
    date: new Date().toLocaleDateString()
  };

  tasks.push(task);
  saveTasks();

  input.value = "";
  showToast("Task added ✅");

  displayTasks();
}

// ==========================
// DISPLAY TASKS
// ==========================
function displayTasks(filter = "all") {
  let list = document.getElementById("taskList");
  if (!list) return;

  list.innerHTML = "";

  let filtered = tasks.filter(task => {
    if (filter === "completed") return task.completed;
    if (filter === "pending") return !task.completed;
    return true;
  });

  if (filtered.length === 0) {
    list.innerHTML = `<p style="text-align:center;">No tasks found 😴</p>`;
    updateStats();
    return;
  }

  filtered.forEach(task => {
    let div = document.createElement("div");
    div.className = "task";

    if (task.completed) div.classList.add("completed");

    div.innerHTML = `
      <div>
        <strong>${task.text}</strong><br>
        <small>${task.date}</small>
      </div>

      <div>
        <button onclick="toggleTask(${task.id})">✔</button>
        <button onclick="deleteTask(${task.id})">❌</button>
      </div>
    `;

    list.appendChild(div);
  });

  updateStats();
}

// ==========================
// DELETE
// ==========================
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  showToast("Deleted 🗑");
  displayTasks();
}

// ==========================
// TOGGLE COMPLETE
// ==========================
function toggleTask(id) {
  tasks = tasks.map(t => {
    if (t.id === id) t.completed = !t.completed;
    return t;
  });

  saveTasks();
  displayTasks();
}

// ==========================
// SAVE LOCAL STORAGE
// ==========================
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ==========================
// SEARCH
// ==========================
function searchTasks() {
  let query = document.querySelector(".topbar input").value.toLowerCase();

  let filtered = tasks.filter(t => t.text.toLowerCase().includes(query));

  let list = document.getElementById("taskList");
  list.innerHTML = "";

  filtered.forEach(task => {
    let div = document.createElement("div");
    div.className = "task";
    div.innerHTML = `<span>${task.text}</span>`;
    list.appendChild(div);
  });
}

// ==========================
// STATS
// ==========================
function updateStats() {
  let total = tasks.length;
  let done = tasks.filter(t => t.completed).length;
  let pending = total - done;

  let boxes = document.querySelectorAll(".box");

  if (boxes.length >= 3) {
    boxes[0].innerText = "Total: " + total;
    boxes[1].innerText = "Done: " + done;
    boxes[2].innerText = "Pending: " + pending;
  }
}

// ==========================
// DARK MODE
// ==========================
function toggleDarkMode() {
  document.body.classList.toggle("dark");
  localStorage.setItem("darkMode", document.body.classList.contains("dark"));
}

// ==========================
// TOAST NOTIFICATION
// ==========================
function showToast(message) {
  let toast = document.createElement("div");
  toast.className = "toast";
  toast.innerText = message;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2000);
}

// ==========================
// LOAD INITIAL DATA
// ==========================
window.onload = () => {
  if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
  }

  displayTasks();

  // fill profile dynamically
  if (user) {
    let profile = document.querySelector("#profile");
    if (profile) {
      profile.innerHTML = `
        <div class="profile-container glass">
          <h2>👤 Profile</h2>
          <p><strong>Name:</strong> ${user.name}</p>
          <p><strong>Email:</strong> ${user.email}</p>
          <p><strong>Status:</strong> Active</p>
        </div>
      `;
    }
  }
};