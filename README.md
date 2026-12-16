# Search Portfolio

## Setup

1. Copy `.env.example` to `.env.local`.
2. Set `SESSION_SECRET` to one long random value.
3. `ADMIN_SETUP_KEY` is optional. Leave it unset for automatic first-time authenticator setup.
4. Install packages with `npm install`.
5. Run with `npm run dev` or build with `npm run build && npm start`.

## Pages

- `/` — public portfolio.
- `/admin/login` — first-time TOTP setup and future admin login.
- `/admin` — authenticated website editor.

## First login

Open `/admin/login`. When `ADMIN_SETUP_KEY` is not configured, the page automatically generates the Google Authenticator/Authy setup secret. Add it to the authenticator app and enter the current six-digit code.

## Persistence

Website content, TOTP configuration, uploaded project images, and uploaded songs are written to the deployed server filesystem. Use a persistent Node.js host or VPS where the project directory remains writable. Stateless serverless hosts that discard runtime filesystem writes are not supported without external storage.

No database or paid API is used.


## Project layout behavior

- One site accent color is used across all project cards and interactions.
- Projects are ordered newest-first using the editable project date.
- Project cards use one uniform size.
- Project ranking numbers are not displayed.

## Audio behavior

- The song library is requested only after **Initialize** is pressed.
- Audio is disabled completely below 768px and the player is hidden on phones.
- Desktop playback starts at 30% volume.
- Initial tracks use a per-tab shuffle bag so refreshes cycle through the library before repeating.

## Current presentation behavior

- Project order is the exact order saved in the admin editor; it is never auto-sorted.
- Project cards and project detail dialogs are text-only and use no generated artwork.
- Desktop audio starts at 20% volume and avoids repeating the previous starting track when more than one song exists.
- Audio remains disabled and hidden below 768px.
