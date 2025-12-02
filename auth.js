// auth.js
// This script should be included on both login and signup pages.
// Make sure the script tag uses: <script type="module" src="auth.js"></script>

import {
  auth,
  db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  ref,
  set,
  get
} from "./firebase-init.js";

document.addEventListener("DOMContentLoaded", () => {

  // --------- SIGNUP (if signup page present) ----------
  const signupBtn = document.getElementById("signupBtn");
  if (signupBtn) {
    signupBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      const username = (document.getElementById("signup-username") || {}).value?.trim() || "";
      const email = (document.getElementById("signup-email") || {}).value?.trim() || "";
      const pass = (document.getElementById("signup-password") || {}).value || "";
      const cpass = (document.getElementById("signup-cpassword") || {}).value || "";
      const role = (document.getElementById("signup-role") || {}).value || "user";

      if (!email || !pass) { alert("Please enter email and password"); return; }
      if (pass !== cpass) { alert("Passwords do not match"); return; }

      try {
    const userCred = await createUserWithEmailAndPassword(auth, email, pass);
    const uid = userCred.user.uid;

    await set(ref(db, `authUsers/${uid}`), {
        username: username || userCred.user.displayName || "",
        email,
        role
    });

    localStorage.setItem("loggedUserRole", role);
    localStorage.setItem("loggedUser", username || email);
    localStorage.setItem("uid", uid);

    alert("Account created successfully!");

    // ⬇️ Redirect to login page
    window.location.href = "index.html";

} catch (err) {
    console.error(err);
    alert("Signup failed: " + err.message);
}

    });
  }

  // --------- LOGIN (if login page present) ----------
  const loginBtn = document.getElementById("loginBtn");
  if (loginBtn) {
    loginBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      const email = (document.getElementById("login-email") || {}).value?.trim() || "";
      const password = (document.getElementById("login-password") || {}).value || "";

      if (!email || !password) { alert("Please enter email and password"); return; }

      try {
        const userCred = await signInWithEmailAndPassword(auth, email, password);
        const uid = userCred.user.uid;

        // fetch role from realtime DB - if not found, default to user
        const snap = await get(ref(db, `authUsers/${uid}`));
        let role = "user";
        let username = email;
        if (snap.exists()) {
          const data = snap.val();
          role = data.role || "user";
          username = data.username || email;
        } else {
          // if DB record missing, create a minimal one
          await set(ref(db, `authUsers/${uid}`), {
            username: userCred.user.displayName || email,
            email,
            role: "user"
          });
        }

        localStorage.setItem("loggedUserRole", role);
        localStorage.setItem("loggedUser", username);
        localStorage.setItem("uid", uid);

        alert("Login successful!");

        if (role === "admin") {
          window.location.href = "admin-dashboard.html";
        } else {
          window.location.href = "user-portal.html";
        }
      } catch (err) {
        console.error(err);
        alert("Login Failed: " + err.message);
      }
    });
  }

  // --------- GOOGLE SIGN IN (for both signup & login pages) ----------
  // --------- GOOGLE SIGN IN (for both signup & login pages) ----------
// --------- GOOGLE SIGN IN (ADMIN ONLY) ----------
const googleBtns = document.querySelectorAll(".google-auth-btn");
if (googleBtns.length) {
  googleBtns.forEach(btn => {
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      const provider = new GoogleAuthProvider();

      try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        const uid = user.uid;

        // FORCE ADMIN ROLE ALWAYS
        await set(ref(db, `authUsers/${uid}`), {
          username: user.displayName || "",
          email: user.email,
          role: "admin"  // <- ALWAYS ADMIN
        });

        // Save in localStorage
        localStorage.setItem("loggedUser", user.displayName || user.email);
        localStorage.setItem("userEmail", user.email);
        localStorage.setItem("uid", uid);
        localStorage.setItem("loggedUserRole", "admin");

        alert("Google Sign-in successful! (Admin)");

        // ALWAYS redirect to admin dashboard
        window.location.href = "admin-dashboard.html";

      } catch (err) {
        console.error("Google sign-in error:", err);
        alert("Google Sign-In Failed: " + err.message);
      }
    });
  });
}


});
