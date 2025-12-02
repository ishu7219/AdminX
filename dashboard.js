// dashboard.js
import { db, ref, push, set, onValue, update, remove } from './firebase-init.js';

// ========================
// MINI DOUGHNUT CHARTS
// ========================
function createMini(canvasId, color) {
  const el = document.getElementById(canvasId);
  if (!el) return null;

  return new Chart(el.getContext('2d'), {
    type: 'doughnut',
    data: {
      datasets: [
        {
          data: [0, 100],
          backgroundColor: [color, '#eee'],
          borderWidth: 0
        }
      ]
    },
    options: {
      cutout: '75%',
      plugins: { legend: { display: false } },
      responsive: true,
      maintainAspectRatio: false
    }
  });
}

const miniTotal = createMini('chart-total', '#1F3C88');
const miniPending = createMini('chart-pending', '#F9A826');
const miniApproved = createMini('chart-approved', '#4CAF50');
const miniRejected = createMini('chart-rejected', '#E53935');

// ========================
// DOM ELEMENTS
// ========================
const userForm = document.getElementById('userForm');
const usernameEl = document.getElementById('username');
const emailEl = document.getElementById('email');
const roleEl = document.getElementById('role');
const userTableBody = document.getElementById('userTableBody');

const totalUsersEl = document.getElementById('totalUsers');
const pendingUsersEl = document.getElementById('pendingUsers');
const approvedUsersEl = document.getElementById('approvedUsers');
const rejectedUsersEl = document.getElementById('rejectedUsers');

// ========================
// ADD NEW USER (ADMIN)
// Stored under /users/<uid>
// ========================
userForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const username = usernameEl.value.trim();
  const email = emailEl.value.trim();
  const role = roleEl.value.trim();

  if (!username || !email || !role) return alert("Please fill all fields");

  const usersRef = ref(db, "users");
  const newRef = push(usersRef);

  await set(newRef, {
    id: newRef.key,
    username,
    email,
    role,
    status: "Pending",
    reason: "",
    createdAt: Date.now()
  });

  usernameEl.value = "";
  emailEl.value = "";
  roleEl.value = "";
  usernameEl.focus();
});

// ========================
// LISTEN FOR ALL USERS
// FROM /users
// ========================
const usersRef = ref(db, "users");

onValue(usersRef, (snapshot) => {
  const data = snapshot.val() || {};
  const arr = Object.keys(data).map(k => ({ id: k, ...data[k] }));

  // --------- Stats ---------
  const total = arr.length;
  const pending = arr.filter(u => u.status === "Pending").length;
  const approved = arr.filter(u => u.status === "Approved").length;
  const rejected = arr.filter(u => u.status === "Rejected").length;

  if (totalUsersEl) totalUsersEl.innerText = total;
  if (pendingUsersEl) pendingUsersEl.innerText = pending;
  if (approvedUsersEl) approvedUsersEl.innerText = approved;
  if (rejectedUsersEl) rejectedUsersEl.innerText = rejected;

  const pct = (v) => Math.min(100, Math.round((v / Math.max(1, total)) * 100));

  if (miniTotal) { miniTotal.data.datasets[0].data = [pct(total), 100 - pct(total)]; miniTotal.update(); }
  if (miniPending) { miniPending.data.datasets[0].data = [pct(pending), 100 - pct(pending)]; miniPending.update(); }
  if (miniApproved) { miniApproved.data.datasets[0].data = [pct(approved), 100 - pct(approved)]; miniApproved.update(); }
  if (miniRejected) { miniRejected.data.datasets[0].data = [pct(rejected), 100 - pct(rejected)]; miniRejected.update(); }

  // --------- Render Table ---------
  userTableBody.innerHTML = "";
  arr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  arr.forEach(u => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escape(u.username)}</td>
      <td>${escape(u.email)}</td>
      <td>${escape(u.role)}</td>
      <td>${escape(u.status)}</td>
      <td>${new Date(u.createdAt).toLocaleString()}</td>
      <td class="action-group">
        <button class="btn btn-approve">Approve</button>
<button class="btn btn-reject">Reject</button>
<button class="btn btn-edit">Edit</button>
<button class="btn btn-delete">Delete</button>

      </td>
    `;

    const [approveBtn, rejectBtn, editBtn, deleteBtn] = tr.querySelectorAll("button");

    approveBtn.addEventListener("click", () => approveUser(u.id));
    rejectBtn.addEventListener("click", () => rejectUser(u.id));
    editBtn.addEventListener("click", () => editUser(u.id, u));
    deleteBtn.addEventListener("click", () => deleteUser(u.id));

    userTableBody.appendChild(tr);
  });

});

// ========================
// HELPERS
// ========================
function escape(s) {
  return String(s || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function approveUser(id) {
  await update(ref(db, `users/${id}`), { status: "Approved", reason: "" });
  alert("User Approved");
}

async function rejectUser(id) {
  const reason = prompt("Enter rejection reason:");
  if (reason === null) return;
  await update(ref(db, `users/${id}`), { status: "Rejected", reason });
  alert("User Rejected");
}

async function deleteUser(id) {
  if (!confirm("Delete this user?")) return;
  await remove(ref(db, `users/${id}`));
  alert("User Deleted");
}

function editUser(id, u) {
  const newName = prompt("Edit Username:", u.username);
  if (newName === null) return;

  const newEmail = prompt("Edit Email:", u.email);
  if (newEmail === null) return;

  const newRole = prompt("Edit Role:", u.role);
  if (newRole === null) return;

  update(ref(db, `users/${id}`), {
    username: newName,
    email: newEmail,
    role: newRole
  });

  alert("User Updated");
}
