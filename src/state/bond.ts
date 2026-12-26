import { computed } from '@preact/signals';
import { playSfx } from '../audio/sfx';
import {
  BOND_GIFTS, bondLevelFor, TALK_POINTS, TOUCH_POINTS, VISIT_POINTS, type TouchSpot,
} from '../data/bond';
import { T } from '../i18n/ui';
import type { SaveData } from '../core/save';
import { patchSave, save, showToast } from './store';

export const bondLevel = computed(() => bondLevelFor(save.value.bond));

/** Local calendar day as YYYY-MM-DD. */
const today = (): string => new Date().toLocaleDateString('en-CA');

const actsToday = (): string[] => (save.value.daily.date === today() ? save.value.daily.acts : []);
export const visitedToday = (): boolean => actsToday().includes('visit');

/** Whole days since the last visit, or null when the player has never visited. */
export function daysAway(): number | null {
  const { date } = save.value.daily;
  return date ? Math.round((Date.parse(today()) - Date.parse(date)) / 86_400_000) : null;
}

/** Adds points in one save write and hands over the gift. Returns the new level when one was reached. */
function gain(points: number, patch: Partial<SaveData>): number | null {
  const before = bondLevel.value;
  const bond = save.value.bond + points;
  const level = bondLevelFor(bond);
  let gift = 0;
  for (let reached = before + 1; reached <= level; reached++) gift += BOND_GIFTS[reached - 1] ?? 0;
  patchSave({ ...patch, bond, crystals: save.value.crystals + gift });
  if (level === before) return null;
  playSfx('starUp');
  showToast(T.bondUp(level, gift));
  return level;
}

/** Awards a once-a-day gesture. `gained` is false when it was already done today. */
function daily(act: 'visit' | TouchSpot, points: number): { gained: boolean; levelUp: number | null } {
  const acts = actsToday();
  if (acts.includes(act)) return { gained: false, levelUp: null };
  return { gained: true, levelUp: gain(points, { daily: { date: today(), acts: [...acts, act] } }) };
}

export const visit = () => daily('visit', VISIT_POINTS);
export const touch = (spot: TouchSpot) => daily(spot, TOUCH_POINTS);

export function finishTalk(id: string): { gained: boolean; levelUp: number | null } {
  if (save.value.talks.includes(id)) return { gained: false, levelUp: null };
  return { gained: true, levelUp: gain(TALK_POINTS, { talks: [...save.value.talks, id] }) };
}
