/**
 * Counts in-flight model requests. A laptop GPU/CPU runs one generation
 * well; extra requests are refused straight away (not queued) so the
 * learner gets a clear "busy" message instead of a silent wait.
 */
export interface SlotPool {
  /** Returns a release function, or null if every slot is taken. Release is idempotent. */
  tryAcquire(): (() => void) | null;
  readonly active: number;
}

export function createSlotPool(max: number): SlotPool {
  let active = 0;
  return {
    tryAcquire() {
      if (active >= max) return null;
      active += 1;
      let released = false;
      return () => {
        if (released) return;
        released = true;
        active -= 1;
      };
    },
    get active() {
      return active;
    },
  };
}
