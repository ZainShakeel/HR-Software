# NexHR mobile app (React Native, Expo)

The app for employees and managers: check in and out with location, attendance, leave, payslips, notifications,
announcements, and for managers leave approvals and the team's day. HR and admin work stays on the website.

It talks to the NexHR server through `/api/mobile/v1` (see `app/api/mobile/v1/[...path]/route.ts` in the web project).

## Try it on your phone (free, no store)

1. Install **Expo Go** from the Play Store or App Store.
2. On this computer, in the `mobile` folder: `npm install` (first time only), then `npx expo start`.
3. Scan the QR code shown in the terminal (Android: inside Expo Go. iPhone: with the Camera app).

The phone and the computer must be on the same Wi-Fi. The app signs in against the live site by default.
To use a server on this computer instead, create `mobile/.env.local` with
`EXPO_PUBLIC_API_URL=http://<this computer's IP address>:3000`.

## Build an installable app

Uses Expo's build service (EAS). A free Expo account is needed; the free plan has a monthly build limit.

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview   # an APK you can install directly
npx eas-cli@latest build --platform android                     # an AAB for the Play Store
npx eas-cli@latest build --platform ios                         # needs an Apple Developer account
```

Before a store release set the final app id in `app.json` (`android.package`, `ios.bundleIdentifier`),
currently `co.nexhr.app`.

## Checks

```bash
npx tsc --noEmit                    # types
npx expo export --platform web      # a browser build in dist/, used for the automated tests
```

## Layout

- `src/app/` screens (Expo Router: each file is a screen, `(tabs)` is the bottom bar)
- `src/lib/api.ts` server calls, token storage, formatters
- `src/lib/auth.tsx` who is signed in
- `src/components/ui.tsx` shared building blocks

## Not in this version

Push notifications, photo upload, attendance correction requests, expense and loan requests, and offline use.
Dates on the leave form are typed (YYYY-MM-DD) with quick buttons; there is no calendar picker yet.
