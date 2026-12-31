---
name: ship
description: Deploy TradeShield AI to Firebase Hosting and verify the live site.
---
1. Run the test skill; do not deploy with failures.
2. Confirm firebase login and the project id. Enable Anonymous and Google sign-in and Firestore (asia-south1); give the user exact console steps if the CLI cannot.
3. firebase deploy --only hosting,firestore
4. Open the live URL in the built-in browser and repeat the main flow in both themes.
5. Report the URL and what was verified.
