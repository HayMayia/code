/* ============================================================
   Firebase configuration — coding-class-7c07c
   ------------------------------------------------------------
   Already wired. Remaining checklist (if not done yet):
   1. Firebase Console → Authentication → Get started
      → Sign-in method → enable **Email/Password** → Save
   2. Firebase Console → Firestore Database → Create database
      (start in test mode, then lock down with the rules below)
   3. Recommended Firestore rules (Firestore → Rules):
        rules_version = '2';
        service cloud.firestore {
          match /databases/{db}/documents {
            match /users/{uid} {
              allow read, write: if request.auth != null
                                 && request.auth.uid == uid;
            }
          }
        }
   ============================================================ */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyAMuS8dDV-r_1A5sgv0ujBKinGGk2mr4tQ",
  authDomain: "coding-class-7c07c.firebaseapp.com",
  projectId: "coding-class-7c07c",
  storageBucket: "coding-class-7c07c.firebasestorage.app",
  messagingSenderId: "488633246960",
  appId: "1:488633246960:web:0200edf835637044e24e35",
  measurementId: "G-58J1TPXL4C"
};
