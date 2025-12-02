import { db, ref, push, set, onValue, update, remove } from "./firebase-init.js";

const usersRef = ref(db, "users");

// ADD USER
document.getElementById("addUserForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("u-name").value.trim();
    const email = document.getElementById("u-email").value.trim();
    const role = document.getElementById("u-role").value.trim();

    if (!username || !email || !role) {
        alert("All fields required");
        return;
    }

    const newUserRef = push(usersRef);

    await set(newUserRef, {
        username,
        email,
        role,
        status: "Pending",
        reason: "",
        createdAt: Date.now()
    });

    document.getElementById("u-name").value = "";
    document.getElementById("u-email").value = "";
    document.getElementById("u-role").value = "";

    alert("User added successfully");
});

// RENDER TABLE
function renderTable(users) {
    const tbody = document.getElementById("userTableBody");
    tbody.innerHTML = "";

    Object.keys(users).forEach((id) => {
        const u = users[id];

        tbody.innerHTML += `
            <tr>
                <td>${u.username}</td>
                <td>${u.email}</td>
                <td>${u.role}</td>
                <td>${u.status}</td>
                <td>${u.reason || "-"}</td>
                <td>
    <div class="action-buttons">
        <button class="btn btn-approve">✓ Approve</button>
        <button class="btn btn-reject">⚠ Reject</button>
        <button class="btn btn-delete">🗑 Delete</button>
    </div>
</td>


            </tr>`;
    });
}

// LIVE LISTEN FIREBASE
onValue(usersRef, (snapshot) => {
    const data = snapshot.val() || {};
    renderTable(data);
});

// APPROVE
window.approveUser = async (id) => {
    await update(ref(db, "users/" + id), {
        status: "Approved",
        reason: ""
    });
};

// REJECT
window.rejectUser = async (id) => {
    const reason = prompt("Enter rejection reason:");
    if (!reason) return;

    await update(ref(db, "users/" + id), {
        status: "Rejected",
        reason
    });
};

// DELETE
window.deleteUser = async (id) => {
    if (!confirm("Delete user?")) return;
    await remove(ref(db, "users/" + id));
};
