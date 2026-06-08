type Release = () => void;

const acpSessionLocks = new Map<string, Promise<void>>();

export async function acquireAcpSessionRunLock(key: string): Promise<Release> {
  const prior = acpSessionLocks.get(key) ?? Promise.resolve();
  let releaseCurrent: Release = () => {};
  const current = prior
    .catch(() => undefined)
    .then(() => new Promise<void>((resolve) => {
      releaseCurrent = resolve;
    }));
  acpSessionLocks.set(key, current);
  await prior.catch(() => undefined);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    releaseCurrent();
    if (acpSessionLocks.get(key) === current) {
      acpSessionLocks.delete(key);
    }
  };
}
