import { createCalma, type Clock } from "../core/calma";

const browserClock: Clock = {
  now: () => new Date(),
  get timeZone() {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  },
};

export const calma = createCalma({ dbName: "calma", clock: browserClock });
