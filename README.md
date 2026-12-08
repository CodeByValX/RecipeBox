# RecipeBox 🍲

A React Native (Expo) recipe book: browse recipes, open their details, add / edit / delete your own and attach a photo.

## 📦 Download APK

**[⬇ Download RecipeBox.apk](https://expo.dev/accounts/valentin_09/projects/recipebox/builds/f408dab6-0db6-487b-b59c-e6b5ebc276bc)**

## 🚀 Installation & Run

Requirements: Node.js 20+, npm, the **Expo Go** app on your phone (or an Android emulator).

```bash
git clone https://github.com/CodeByValX/RecipeBox.git
cd recipebox
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) / Camera (iOS), or press `a` for an Android emulator.

**Demo login:** `emilys` / `emilyspass` (or create a new account with *Register*).

### Build the APK
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

## Tech stack
Expo · React Navigation (Native Stack + Bottom Tabs) · expo-secure-store · expo-image-picker · @react-native-community/slider · DummyJSON API

---

# Functional Guide

## 1. Project Overview

**Application Name:** RecipeBox

**Application Category / Topic:** Food / Lifestyle

**Main Purpose:** RecipeBox is a personal digital cookbook. Users can browse a catalog of recipes loaded from a server, open the full ingredients and cooking steps, and keep their own collection by adding, editing and deleting recipes with a photo. It solves the problem of keeping recipes scattered across notes and bookmarks in one simple mobile app.

## 2. User Access & Permissions

### Guest (Not Authenticated)
- Available screens: **Login** and **Register** only.
- No internal screen can be reached without a session.

### Authenticated User
- **Main sections / tabs:** *Recipes* and *Profile*.
- **Details screens:** Recipe Details, Tag Recipes (recipes filtered by tag).
- **Create / Edit / Delete:** create a recipe (+ button), edit it, delete it (with confirmation). Profile photo can be changed.

## 3. Authentication & Session Handling

### Authentication Flow
1. On start the app shows a loading indicator while it looks for a stored session.
2. The session (token + user) is read from secure storage. If found → Main app, otherwise → Login.
3. On successful login/registration the session is saved and the navigator automatically switches to the Main app.
4. On logout the session is deleted from secure storage and the user returns to Login.

### Session Persistence
- The session is stored with **expo-secure-store** (encrypted, not AsyncStorage).
- On every restart the stored session is restored → automatic login.

## 4. Navigation Structure

### Root Navigation Logic
The root Stack Navigator renders either the Auth screens (Login, Register) or the Main app, depending on whether a user exists. Protected screens do not exist in the tree for guests.

### Main Navigation
Bottom Tabs with 2 sections: **Recipes** and **Profile**.

### Nested Navigation
The *Recipes* tab contains its own Stack Navigator: RecipeList → RecipeDetails → TagRecipes / RecipeForm. 3 composed navigators in total (Root Stack → Tabs → Recipes Stack), 7 screens, 3 of them dynamic (RecipeDetails, TagRecipes, RecipeForm in edit mode).

## 5. List → Details Flow

### List / Overview Screen
- Shows recipe cards (photo, name, cuisine, difficulty, time, rating) loaded from the API.
- The user can search by name, pull to refresh, tap a card, or tap + to add a recipe.

### Details Screen
- Opened with `navigation.navigate('RecipeDetails', { id })`.
- Receives the recipe `id` through route params and shows ingredients, steps and tags. Tapping a tag opens *Tag Recipes* (`{ tag }` param).

## 6. Data Source & Backend

### Backend Type
- **Simulated backend – DummyJSON** (`https://dummyjson.com`): `/auth/login`, `/users/add`, `/recipes`.
- DummyJSON does not persist writes, so created / edited / deleted recipes are kept in a local in-memory overlay and re-applied after every refresh (short-term persistence).

## 7. Data Operations (CRUD)

### Read (GET)
- `GET /recipes` fills the list; `GET /recipes/tag/{tag}` fills the tag screen; `GET /recipes/{id}` is used as a fallback on the details screen. Loading and error states (with retry) are handled; pull-to-refresh reloads the list.

### Create (POST)
- The + button opens the recipe form; submit sends `POST /recipes/add` and the new recipe appears on top of the list.

### Update / Delete (Mutation)
- **Update** (`PUT /recipes/{id}`) and **Delete** (`DELETE /recipes/{id}`) are both implemented.
- After the request the shared recipes context is updated, so the list and details screens refresh immediately.

## 8. Forms & Validation

### Forms Used
- Login form
- Register form
- Recipe form (create / edit)

### Validation Rules
- **Username** (Register): required, min 3 chars, letters/numbers/_ only.
- **Email** (Register): required, valid email format.
- **Password** (Register): required + min 6 characters + must contain a digit; confirm password must match.
- **Recipe name:** required, min 3 chars. **Ingredients:** required, at least 2 lines. **Instructions:** required, min 10 chars.
- Extra input controls: **Slider** (prep time), **Switch** (vegetarian), custom **segmented picker** (difficulty).
- The keyboard never covers inputs (KeyboardAvoidingView + ScrollView); SafeArea and StatusBar are configured.

## 9. Native Device Features

### Used Native Feature(s)
- **Camera / Image Picker** (`expo-image-picker`).

### Usage Description
- In the recipe form the user can take a photo of the dish or choose one from the gallery; it is shown on the recipe card and details.
- In *Profile* the user can take a new profile picture or choose one from the gallery (kept in the secure session).

## 10. Typical User Flow
1. Open the app → log in (or register).
2. Browse the recipe list, search or pull to refresh.
3. Open a recipe to read ingredients and steps; tap a tag to see similar recipes.
4. Tap + to add a recipe with a photo, then edit or delete it from its details screen.
5. Open *Profile* to change the photo or log out.

## 11. Error & Edge Case Handling
- **Authentication errors:** wrong credentials or server errors show an alert; form fields show inline validation messages.
- **Network or data errors:** an error view with a "Try again" button; failed create/update/delete show an alert and keep the UI consistent.
- **Empty states:** friendly messages for an empty list, no search results and tags without recipes.
