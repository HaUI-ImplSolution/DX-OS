// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { ApiError } from '../errors.js';

const HOUR_MS = 3600000;

// One turn at a time for a person, and a number of turns in any hour. The returned function ends the turn.
export function turnLimit(perHour: number, now: () => number = Date.now) {
  const people = new Map<string, { times: number[]; busy: boolean }>();
  return (subject: string): (() => void) => {
    const person = people.get(subject) ?? { times: [], busy: false };
    person.times = person.times.filter(time => now() - time < HOUR_MS);
    if (person.busy) throw new ApiError(429, 'ERR_CHAT_BUSY', 'A turn of this person is still running');
    if (person.times.length >= perHour)
      throw new ApiError(429, 'ERR_CHAT_LIMIT', 'The turns of this hour are used up');
    person.times.push(now());
    person.busy = true;
    people.set(subject, person);
    return () => { person.busy = false; };
  };
}
