import { initializeApp } from "https://www.gstatic.com/firebasejs/9.17.1/firebase-app.js";
import { 
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup
} from "https://www.gstatic.com/firebasejs/9.17.1/firebase-auth.js";

import {
    getDatabase,
    ref,
    set,
    get,
    push,
    onValue,
    update,
    remove
} from "https://www.gstatic.com/firebasejs/9.17.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBo5VxyqgkoZsrvz7ktpM6SE1b9Nu5GtLc",
  authDomain: "admin-22a0e.firebaseapp.com",
  projectId: "admin-22a0e",
  storageBucket: "admin-22a0e.appspot.com",
  messagingSenderId: "830020239410",
  appId: "1:830020239410:web:735bd080832aeb88a53c2b",
  databaseURL: "https://admin-22a0e-default-rtdb.firebaseio.com/"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

// export reusable functions
export {
  ref, set, get, push, onValue, update, remove,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup
};
