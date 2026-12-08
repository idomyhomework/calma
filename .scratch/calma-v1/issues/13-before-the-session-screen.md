# 13: "Before the Session" screen

**What to build:** For a planned Session, a person opens "Before the Session" and sees everything since the last held Session: mood over that period, hard Thoughts, every Thought marked To discuss, Homework of the last held Session with done or not done, and Steps completed in that window. With no earlier held Session, it covers the last 30 days.

**Blocked by:** 03, 06, 10, 12

**Status:** ready-for-agent

- [ ] The window runs from the last held Session before this one (exclusive) to this Session's date (inclusive)
- [ ] With no earlier held Session the window is the last 30 days
- [ ] It shows the mood series, hard Thoughts and To discuss Thoughts (from any date, until covered by a held Session's window)
- [ ] It shows the last held Session's Homework with done or not done
- [ ] It shows Steps completed in the window
- [ ] It never shows counts or trends of hard Thoughts
- [ ] Core tests cover the window, the first-Session case and each section
