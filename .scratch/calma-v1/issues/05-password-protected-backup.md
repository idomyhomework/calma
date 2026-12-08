# 05: Password-protected Backup

**What to build:** When exporting, a person can optionally set a password; the Backup file is then encrypted and can only be imported with that password. A wrong password gives a clear, kind error and changes nothing.

**Blocked by:** 04

**Status:** ready-for-agent

- [ ] Export offers an optional password
- [ ] With a password the file contents are unreadable without it (PBKDF2-derived key, AES-GCM)
- [ ] Import of a protected file asks for the password
- [ ] A wrong password shows a clear error and leaves existing data untouched
- [ ] Core tests cover round-trip with password and wrong-password rejection
