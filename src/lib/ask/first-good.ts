interface Patience {
  /** Without an answer after this time the next model is asked as well. */
  nextAfterMs: number;
  /** After this time nobody waits any longer. */
  giveUpAfterMs: number;
}

export interface FirstGood<T> {
  model: string;
  value: T;
  /** Models that failed before, with the reason. */
  failed: string[];
}

/**
 * Asks the models in their order until one gives a usable answer.
 *
 * A model that fails is followed by the next one at once. A slow one is not
 * cancelled: the next one starts beside it, and the first usable answer wins,
 * because many good answers need only a little longer. The rest is stopped.
 */
export function firstGood<T>(
  models: string[],
  ask: (model: string, signal: AbortSignal) => Promise<T>,
  { nextAfterMs, giveUpAfterMs }: Patience,
): Promise<FirstGood<T>> {
  return new Promise((resolve, reject) => {
    const others = new AbortController();
    const failed: string[] = [];
    let next = 0;
    let running = 0;
    let done = false;
    let slow: ReturnType<typeof setTimeout> | undefined;

    const finish = (settle: () => void) => {
      done = true;
      clearTimeout(slow);
      clearTimeout(end);
      others.abort();
      settle();
    };
    const fail = () =>
      finish(() => reject(new Error(failed.join("; ") || "no answer")));
    const end = setTimeout(() => {
      failed.push(`gave up after ${giveUpAfterMs} ms`);
      fail();
    }, giveUpAfterMs);

    const askNext = () => {
      clearTimeout(slow);
      if (next >= models.length) {
        if (running === 0) fail();
        return;
      }
      const model = models[next++];
      running++;
      slow = setTimeout(askNext, nextAfterMs);
      ask(model, others.signal).then(
        (value) => {
          if (!done) finish(() => resolve({ model, value, failed }));
        },
        (error: unknown) => {
          running--;
          if (done) return;
          failed.push(
            `${model}: ${error instanceof Error ? error.message : error}`,
          );
          askNext();
        },
      );
    };
    askNext();
  });
}
