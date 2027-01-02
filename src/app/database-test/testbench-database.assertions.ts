export function databaseAssert(
  condition: unknown,
  message: string,
): asserts condition {
  if (!condition) throw new Error(`Database assertion failed: ${message}`);
}

export function databaseAssertEqual(
  actual: unknown,
  expected: unknown,
  message: string,
): void {
  databaseAssert(
    actual === expected,
    `${message}; expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
  );
}

export function databaseAssertDeepEqual(
  actual: unknown,
  expected: unknown,
  message: string,
): void {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  databaseAssert(a === e, `${message}; expected ${e}, got ${a}`);
}

export function databaseAssertInstanceOf<T>(
  value: unknown,
  ctor: new (...args: any[]) => T,
  message: string,
): asserts value is T {
  databaseAssert(
    value instanceof ctor,
    `${message}; got ${value?.constructor?.name || typeof value}`,
  );
}

export async function databaseAssertThrowsAsync(
  callback: () => Promise<unknown>,
  message: string,
): Promise<unknown> {
  try {
    await callback();
  } catch (error) {
    return error;
  }
  throw new Error(
    `Database assertion failed: ${message}; expected promise to throw`,
  );
}
