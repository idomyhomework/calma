# 15: PIN lock

**What to build:** A person can set, change and remove a 4–6 digit PIN. When setting it they are told plainly that a forgotten PIN can only be cleared by wiping the app and importing a Backup. Calma locks after more than 60 seconds in the background. The lock screen links to the Help screen. "Forgot PIN" wipes all data so a Backup can be imported.

**Blocked by:** 01, 14

**Status:** ready-for-agent

- [ ] A PIN can be set, changed and removed; it is stored only as a salted hash
- [ ] Setting a PIN shows the no-recovery warning
- [ ] The app locks after more than 60 seconds hidden and unlocks with the right PIN
- [ ] The Help screen is reachable from the lock screen
- [ ] "Forgot PIN" wipes all data after confirmation
- [ ] Core tests cover set, verify, change, remove and wipe
- [ ] E2E: lock after background time, unlock with PIN, reach Help from the lock screen
