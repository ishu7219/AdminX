// users-db.js  (Realtime Database)
import { db, ref, push, set, get, child } from "./firebase-init.js";

/* USER STRUCTURE
/users/userId = {
  username, email, role,
  status: "Pending" | "Approved" | "Rejected",
  reason: "",
  createdAt
}
*/

// Add user
export async function addUser(username, email, role) {
  const usersRef = ref(db, "users");
  const newUserRef = push(usersRef);

  const payload = {
    id: newUserRef.key,
    username,
    email,
    role,
    status: "Pending",
    reason: "",
    createdAt: Date.now()
  };

  await set(newUserRef, payload);
  return payload;
}

// Get all users once
export async function getUsersOnce() {
  const snap = await get(ref(db, "users"));
  if (!snap.exists()) return [];
  return Object.values(snap.val());
}
