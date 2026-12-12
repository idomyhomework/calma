# 04: Backup export and import

**What to build:** A person can export all their data to one Backup file and import it on another browser or device. Import warns that it replaces everything, validates the file and its format version before touching data, and leaves existing data untouched if anything fails. A gentle reminder appears 7 days after the last export. The Backup covers every table generically, so tables added by later tickets are included without extra work.

**Blocked by:** 01

**Status:** done

- [x] Export produces one file with an app marker, format version, export time and every table
- [x] Import shows a replace-everything warning before proceeding
- [x] A corrupt, foreign or newer-version file is rejected and existing data stays untouched
- [x] A successful import replaces all data in one transaction
- [x] The weekly Backup reminder shows when 7 days have passed since the last export (or, before the first export, once there is data)
- [x] New tables are included in Backup without changing Backup code
- [x] Core tests cover round-trip, rejection cases and the reminder
- [x] E2E: export, then import into a fresh browser profile, and the data is all there
