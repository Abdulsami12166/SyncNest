# Drive Project

MERN backend plus a bare React Native Android app that lets a user register, log in, and upload, update, or delete files.

## Stack

- Backend: Node.js, Express, MongoDB, JWT, Multer, Cloudinary
- Mobile: React Native CLI, TypeScript, AsyncStorage, Document Picker

## Backend setup

1. Open `backend/.env` and add the missing `CLOUDINARY_API_SECRET`.
2. Install packages:
   `cd backend`
   `npm install`
3. Start the API:
   `npm run dev`

The API runs on `http://localhost:5000` by default.

## Mobile setup

1. Keep `mobile/.env` as `API_URL=http://10.0.2.2:5000/api` when using the Android emulator.
2. Install packages:
   `cd mobile`
   `npm install`
3. Start Metro:
   `npm start`
4. In another terminal run Android:
   `npm run android`

## Flow

- Register screen
- Login screen
- Home screen with file upload, update, delete, refresh, and direct open actions

## Notes

- Uploaded files are forced to unique Cloudinary public IDs.
- File routes are protected with JWT middleware.
- MongoDB stores auth users and file metadata.
- The Cloudinary API secret was not provided, so upload actions will not work until that value is added.
