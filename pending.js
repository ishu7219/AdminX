import { db, ref, onValue, update } from "./firebase-init.js";

const usersRef = ref(db, "users");
const tbody = document.getElementById("pendingTable");

// Load only Pending users
onValue(usersRef, (snapshot) => {
  const data = snapshot.val() || {};
  tbody.innerHTML = "";

  Object.keys(data).forEach((id) => {
    const u = data[id];

    if (u.status === "Pending") {
      tbody.innerHTML += `
        <tr>
          <td>${u.username}</td>
          <td>${u.email}</td>
          <td>${u.role}</td>
          <td>${new Date(u.createdAt).toLocaleString()}</td>
          <td>
            
            <button class="btn btn-approve">Approve</button>
<button class="btn btn-reject">Reject</button>

          </td>
        </tr>
      `;
    }
  });
});

window.approveUser = async (id) => {
  await update(ref(db, "users/" + id), {
    status: "Approved",
    reason: ""
  });
  alert("User Approved");
};

window.rejectUser = async (id) => {
  const reason = prompt("Enter rejection reason:");
  if (!reason) return;

  await update(ref(db, "users/" + id), {
    status: "Rejected",
    reason
  });

  alert("User Rejected");
};
