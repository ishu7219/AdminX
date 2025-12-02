import { db, ref, onValue, update } from "./firebase-init.js";
import { createDocument } from "./documents-db.js";

// HTML refs
const userSelect = document.getElementById("userSelect");
const docNameEl = document.getElementById("docName");
const docTable = document.getElementById("docTable");

// userId → username
let userMap = {};

// --------------------------------------------------
// LOAD ALL USERS + Approved Users Dropdown
// --------------------------------------------------
function loadAllUsers() {
    const usersRef = ref(db, "users");

    onValue(usersRef, (snapshot) => {
        userSelect.innerHTML = "";
        userMap = {};

        snapshot.forEach(child => {
            const user = child.val();
            const uid = child.key;

            userMap[uid] = user.username || "Unknown";

            if (user.status === "Approved") {
                userSelect.innerHTML += `
                    <option value="${uid}" data-username="${user.username}">
                        ${user.username} (${user.email})
                    </option>
                `;
            }
        });
    });
}

// --------------------------------------------------
// CREATE DOCUMENT (Workflow Style like your friend's)
// --------------------------------------------------
window.createDocument = async function () {
    const name = docNameEl.value.trim();
    const selectedUsers = [...userSelect.selectedOptions];

    if (!name) return alert("Enter document name");
    if (selectedUsers.length === 0) return alert("Select at least one user");

    // Build workflow array
    const workflow = selectedUsers.map((opt, index) => ({
        userId: opt.value,
        username: opt.dataset.username,
        status: index === 0 ? "Pending" : "Waiting"
    }));

    const docData = {
        name: name,
        users: workflow,        // <-- workflow array
        currentIndex: 0,
        status: "Pending",
        createdAt: Date.now()
    };

    await createDocument(docData); // your backend method

    alert("Document created!");

    docNameEl.value = "";
    userSelect.value = "";
};

// --------------------------------------------------
// LISTEN + DISPLAY DOCUMENTS
// --------------------------------------------------
function listenDocuments() {
    const docRef = ref(db, "documents");

    onValue(docRef, (snapshot) => {
        docTable.innerHTML = `
            <tr>
                <th>Document</th>
                <th>Workflow</th>
                <th>Current</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>
        `;

        snapshot.forEach(child => {
            const doc = child.val();
            const docId = child.key;

            let workflowHTML = doc.users
                .map(u => `${u.username} – <b>${u.status}</b>`)
                .join("<br>");

            const currentUser = doc.users[doc.currentIndex]?.username || "-";

            docTable.innerHTML += `
                <tr>
                    <td>${doc.name}</td>
                    <td>${workflowHTML}</td>
                    <td>${currentUser}</td>
                    <td>${doc.status}</td>
                    <td>
                        ${
                            doc.status === "Pending"
                                ? `<button class="btn btn-approve" onclick="approveUser('${docId}')">
                                       ✓ Approve
                                   </button>`
                                : ""
                        }
                        <button class="btn btn-delete" onclick="deleteDocument('${docId}')">
                            🗑 Delete
                        </button>
                    </td>
                </tr>
            `;
        });
    });
}

listenDocuments();

// --------------------------------------------------
// APPROVAL FLOW (Move to next user)
// --------------------------------------------------
window.approveUser = async function (docId) {
    const docRef = ref(db, `documents/${docId}`);

    onValue(docRef, async (snap) => {
        const doc = snap.val();
        if (!doc) return;

        let index = doc.currentIndex;

        // mark current as Approved
        doc.users[index].status = "Approved";

        // move to next user
        if (index < doc.users.length - 1) {
            doc.users[index + 1].status = "Pending";
            index++;
        } else {
            doc.status = "Approved"; // whole document approved
        }

        await update(docRef, {
            users: doc.users,
            currentIndex: index,
            status: doc.status
        });
    }, { onlyOnce: true });
};

// --------------------------------------------------
// DELETE DOCUMENT
// --------------------------------------------------
window.deleteDocument = async function (id) {
    if (!confirm("Delete this document?")) return;
    await update(ref(db, `documents/${id}`), null);
};

// INIT
loadAllUsers();
