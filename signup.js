// signup.js
import {
  auth,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup
} from "./firebase-init.js";

document.addEventListener("DOMContentLoaded", () => {
  const signupBtn = document.getElementById("signupBtn");
  const googleSignupBtn = document.getElementById("googleSignupBtn");

  if (signupBtn) {
    signupBtn.addEventListener("click", async () => {
      const name = (document.getElementById("signupName") || {}).value || "";
      const email = (document.getElementById("signupEmail") || {}).value || "";
      const pass = (document.getElementById("signupPassword") || {}).value || "";
      const confirm = (document.getElementById("signupConfirmPassword") || {}).value || "";

      if (!email || !pass) { alert("Please enter email and password"); return; }
      if (pass !== confirm) { alert("Passwords do not match"); return; }

      try {
        const res = await createUserWithEmailAndPassword(auth, email, pass);
        console.log("User created:", res.user);
        localStorage.setItem("loggedUser", res.user.email);
        // Optionally save user info to realtime DB or Firestore here
        window.location.href = "user-portal.html";
      } catch (err) {
        console.error("Signup error:", err);
        alert("Signup failed: " + err.message);
      }
    });
  } else {
    console.warn("signupBtn not found in DOM");
  }

  if (googleSignupBtn) {
    googleSignupBtn.addEventListener("click", async () => {
      const provider = new GoogleAuthProvider();
      try {
        const result = await signInWithPopup(auth, provider);
        console.log("Google signup success:", result.user);
        localStorage.setItem("loggedUser", result.user.email);
        window.location.href = "user-portal.html";
      } catch (err) {
        console.error("Google signup error:", err);
        alert("Google signup failed: " + err.message);
      }
    });
  } else {
    console.warn("googleSignupBtn not found in DOM");
  }
});
