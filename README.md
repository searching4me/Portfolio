# Search Portfolio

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
