/* ============================================================
   Firebase configuration
   ------------------------------------------------------------
   SETUP (one time, ~5 minutes):
   1. Go to https://console.firebase.google.com → Add project
      (name it e.g. "day1-learn"; Analytics optional)
   2. In your project: Build → Authentication → Get started
      → Sign-in method → enable **Email/Password**
   3. Build → Firestore Database → Create database
      (production mode → start in test mode for now,
       or lock down later with rules below)
   4. Project settings → General → Your apps → Web (</>)
      → Register app → copy the firebaseConfig object
   5. Paste it below, replacing the placeholder values.
   6. Recommended Firestore rules (Firestore → Rules):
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
  apiKey: "PASTE_YOUR_apiKey",
  authDomain: "PASTE_YOUR_authDomain",
  projectId: "PASTE_YOUR_projectId",
  storageBucket: "PASTE_YOUR_storageBucket",
  messagingSenderId: "PASTE_YOUR_messagingSenderId",
  appId: "PASTE_YOUR_appId"
};
