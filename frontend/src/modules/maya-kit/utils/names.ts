// Titles people put before their name, with or without the dot.
const TITLES = /^(dr|mr|mrs|ms|miss|mx|prof|er|adv|shri|smt)\.?$/i;

/**
 * The name to greet someone by: the first word of their full name, skipping
 * titles, so "Dr. Asha Rao" is greeted as "Asha". `undefined` when there is
 * no name to use.
 */
export function firstName(fullName?: string | null): string | undefined {
  const words = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  return words.find((w) => !TITLES.test(w));
}
