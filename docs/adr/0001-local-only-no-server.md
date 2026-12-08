# Data lives only on the device: no server, no accounts, no analytics

The app holds therapy notes and the darkest thoughts of its users, and it is free with no revenue to pay for secure hosting. So all data stays in the browser's local storage on the person's device; there is no backend, no sign-in, no sync and no analytics or crash reporting that leaves the device. Losing a phone is covered by a user-made Backup file and a weekly reminder to make one, not by the cloud.

## Consequences

- iOS may evict data of a site that is not installed to the home screen, so the app must push the person to install it as a PWA.
- Moving to another device means Backup → import; there is no other path.
- Any future sync must be an explicit, opt-in reversal of this ADR, ideally end-to-end encrypted.
