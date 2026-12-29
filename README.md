# ClassMate

ClassMate is an Expo and React Native timetable organizer for college students. It manages recurring classes, events, reminders, weekly statistics and timetable exports.

## Run locally

Use Node.js 24 and npm. From the project directory, run

```sh
npm install
npm run api
```

In a second terminal, run

```sh
npx expo start
```

Open the app on a device. In **Settings → Backend connection**, enter the API address and select **Save connection**. For a phone on the same Wi-Fi, use the computer's LAN address, for example `http://192.168.1.20:3000`. Allow port 3000 through the computer firewall if needed. `localhost` on a phone refers to the phone itself. The API also exposes `GET /health`.

The Android preview build permits HTTP for a trusted LAN demonstration. Use HTTPS for any deployment outside that environment. iOS may require an HTTPS endpoint under App Transport Security. Set `EXPO_PUBLIC_CLASSMATE_API_URL` in a local `.env` or the EAS environment to provide a default address. Never put secrets in an `EXPO_PUBLIC_` variable.

## Backend

The included Node REST API creates a random, device-specific bearer session with `POST /sessions`. `GET /snapshot` reads the session timetable and `PUT /snapshot` saves it. Session tokens are stored on the device. Server data lives in `server/data` by default. Set `PORT` and `CLASSMATE_DATA_DIR` to change the port and persistent storage directory. Keep this directory private and backed up when hosting. Use HTTPS and appropriate rate limiting for a public deployment. The demo service has no account recovery or cross-device sign-in.

The app retains a local copy when disconnected. On reconnect, local changes are uploaded if the local copy changed since the last successful sync. Device notification identifiers remain local. Clearing data while connected also uploads the empty timetable.

## Tests and checks

```sh
npm test
npx expo lint
npx tsc --noEmit
```

Tests cover REST session isolation and persistence, input validation, schedule conflicts, backend status rendering and the details/edit/back navigation flow.

## Installable Android build

The latest verified EAS build package is available as [ClassMate APK](https://expo.dev/artifacts/eas/qc1tRriLCpQieGsaV15ZBUpgc3BaA6v798JVdyA1aDg.apk). Its [EAS build page](https://expo.dev/accounts/kentdexter/projects/ClassMate/builds/50dc3e4f-1d9c-40b9-ba10-148ddc8e455c) contains the build details. A local copy is in `dist/ClassMate.apk`.

```sh
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile android-preview
```

Open the resulting EAS build link on Android and install the APK. Connect to the API in Settings. Notifications require device permission when a class reminder is saved. The preview profile enables cleartext HTTP for LAN demos only. Use a production profile with HTTPS for distribution.

For the demonstration, start `npm run api`, connect the phone to the computer's Wi-Fi, and save the computer's LAN address in Settings. Show the connected status, add a class, and reopen the app to demonstrate the saved timetable. Open class details, edit the class, and press Back twice to demonstrate the navigation flow. Turn off the API and retry the connection to show the error state.

## Functionality log

The times below are the presenter segments supplied for the video. Individual feature start times and the leader's timestamps still need to be confirmed from the final recording.

| Functionality | Shown at (segment) | Presented by |
| --- | --- | --- |
| Home | 00:28–05:14.55 | Ray Charles Pagaregan |
| Class schedule | 00:28–05:14.55 | Ray Charles Pagaregan |
| Class management | 00:28–05:14.55 | Ray Charles Pagaregan |
| Class notifications | 00:28–05:14.55 | Ray Charles Pagaregan |
| Class search | 00:28–05:14.55 | Ray Charles Pagaregan |
| Exams and activities | 05:15–10:03 | Shane Harold Santua |
| Statistics | 05:15–10:03 | Shane Harold Santua |
| Settings | 05:15–10:03 | Shane Harold Santua |
| Timetable export | 05:15–10:03 | Shane Harold Santua |
| Backend connection and REST API demo | 05:15–10:03 | Shane Harold Santua |
| Introduction | Timestamp not provided | Dexter Kent G. Alberca (Group Leader) |
| Presentation coordination | Timestamp not provided | Dexter Kent G. Alberca (Group Leader) |
| Closing | Timestamp not provided | Dexter Kent G. Alberca (Group Leader) |
## Project structure

- `src/app` contains Expo Router routes.
- `src/components/classmate` contains screens and reusable UI.
- `src/providers` and `src/hooks` share app state and manage synchronization.
- `src/services` contains REST and notification access.
- `src/utils` contains navigation and scheduling helpers.
- `server` contains the REST service and `tests` contains automated tests.
