import { db, ref, push, set, onValue, update, remove, get } from "./firebase-init.js";

/*
Structure:
authUsers/
    documents/
        docId/
            id
            name
            users[]
            currentIndex
            status
            createdAt
*/

export async function createDocument(name, usersArray) {
  const docsRef = ref(db, "authUsers/documents");   // 🔥 FIXED PATH
  const newRef = push(docsRef);

  const payload = {
    id: newRef.key,
    name,
    users: usersArray,
    currentIndex: 0,
    status: "Pending",
    createdAt: Date.now()
  };

  await set(newRef, payload);
  return payload;
}

export function listenDocuments(callback) {
  const docsRef = ref(db, "authUsers/documents");   // 🔥 FIXED PATH
  onValue(docsRef, snapshot => {
    const list = [];
    snapshot.forEach(child => list.push(child.val()));
    callback(list);
  });
}

export async function advanceDocument(docId) {
  const docRef = ref(db, `authUsers/documents/${docId}`);   // 🔥 FIXED PATH
  const snap = await get(docRef);
  const doc = snap.val();

  if (!doc) return;

  if (doc.currentIndex < doc.users.length - 1) {
    await update(docRef, { currentIndex: doc.currentIndex + 1 });
  } else {
    await update(docRef, { status: "Approved" });
  }
}

export async function deleteDocument(docId) {
  await remove(ref(db, `authUsers/documents/${docId}`));   // 🔥 FIXED PATH
}
