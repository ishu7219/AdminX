import { listenDocuments, advanceDocument } from "./documents-db.js";
import { db, ref, onValue } from "./firebase-init.js";

const username = localStorage.getItem("loggedUser");
const table = document.getElementById("userDocTable");

if (!username) {
    alert("User not logged in!");
}

listenDocuments((docs) => {
    
    // show only docs assigned to this user
    const myDocs = docs.filter((d) => d.users.includes(username));

    table.innerHTML = "";

    myDocs.forEach((doc) => {
        const myIndex = doc.users.indexOf(username);
        const current = doc.currentIndex;

        let status = "";
        let action = "";

        if (current === myIndex) {
            // it's my turn
            status = `<span class="badge pending-badge">Pending Your Approval</span>`;
            action = `<button class="approve-btn" onclick="approve('${doc.id}')">Approve</button>`;
        }
        else if (current > myIndex) {
            // I already approved
            status = `<span class="badge approved-badge">Approved</span>`;
        }
        else {
            // waiting for others
            status = `<span class="badge wait-badge">Waiting For Others</span>`;
        }

        table.innerHTML += `
            <tr>
                <td>${doc.name}</td>
                <td>${status}</td>
                <td>${action}</td>
            </tr>
        `;
    });

});

// expose function globally  
window.approve = (id) => {
    advanceDocument(id);
    alert("Document Approved!");
};
