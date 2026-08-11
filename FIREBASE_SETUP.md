# Firebase Security Rules Setup

## Firestore Security Rules

The Firestore security rules are stored in `firestore.rules` in the project root.

### How to Apply Rules to Firebase

1. Go to Firebase Console: https://console.firebase.google.com
2. Select your project "nadella-council"
3. Navigate to **Firestore Database** → **Rules** tab
4. Copy the contents from `firestore.rules` file
5. Paste into the rules editor
6. Click **Publish**

### Current Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write access to authenticated users
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Rule Explanation

- **Authenticated users only**: Only users who are logged in via Firebase Authentication can read and write data
- **All collections**: The `/{document=**}` wildcard applies to all collections in the database
- **Development vs Production**: For production, consider more granular rules for specific collections

### Alternative Rules (Development Only - Less Secure)

If you need to test without authentication during development:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

⚠️ **Warning**: Never use the development rules in production as they allow public access to your entire database.

### Test Credentials

- Email: nadellacouncilgdh@gmail.com
- Password: Nadella@123

### Troubleshooting

If you see "Missing or insufficient permissions" error:
1. Ensure Firestore rules are published
2. Check that user is logged in
3. Verify Firebase configuration in `.env` file
4. Check browser console for specific error details
