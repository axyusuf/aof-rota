let counter = 0;

/** Short unique id for locally created records. */
export function uid(prefix = ''): string {
  counter = (counter + 1) % 1_000;
  const time = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}${time}${counter.toString(36)}${rand}`;
}
