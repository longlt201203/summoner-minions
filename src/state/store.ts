import { computed, effect, signal } from '@preact/signals';
import type { ElementId, EnemyId, Foe, MinionId, MissionDef, SpellId, TalentId, TargetPriority, TraitId } from '../core/types';
import { MAX_LOADOUT, MAX_MINION_LEVEL } from '../core/constants';
import {
  freshSave, isAllUnlocked, loadSave, minionLevel, talentLevels, unlockAll, unlockedMinions, unlockedSpells, writeSave, type SaveData, type Settings,
} from '../core/save';
import { LEVEL_COST } from '../data/minions';
import { TALENTS } from '../data/spells';
import type { DialogueLine } from '../i18n/dialogues';

export type Screen =
  | { name: 'loading' }
  | { name: 'title' }
  | { name: 'map' }
  | { name: 'prep'; levelId: string }
  | { name: 'battle'; levelId: string }
  | { name: 'tower' }
  | { name: 'codex' }
  | { name: 'talk' };

export const screen = signal<Screen>({ name: 'loading' });
export const loadProgress = signal(0);
export const loadFailed = signal(false);
export const settingsOpen = signal(false);
export const dialogue = signal<{ lines: DialogueLine[]; done: () => void } | null>(null);

// ───────────────────────────────── Persistence ─────────────────────────────────

export const save = signal<SaveData>(loadSave());
effect(() => writeSave(save.value));

export const patchSave = (patch: Partial<SaveData>): void => {
  save.value = { ...save.value, ...patch };
};
export const patchSettings = (patch: Partial<Settings>): void =>
  patchSave({ settings: { ...save.value.settings, ...patch } });

/** Clears progress but keeps the player's settings. */
export const resetProgress = (): void => {
  save.value = { ...freshSave(), settings: save.value.settings };
};

export const allUnlocked = computed(() => isAllUnlocked(save.value));
export const unlockEverything = (): void => {
  save.value = unlockAll(save.value);
};

export const minions = computed(() => unlockedMinions(save.value));
export const spells = computed(() => unlockedSpells(save.value));
export const talents = computed(() => talentLevels(save.value));

/** The saved loadout filtered to what is unlocked, topped up when there is room and nothing was chosen. */
export const loadout = computed<MinionId[]>(() => {
  const available = minions.value;
  const chosen = save.value.loadout.filter((id): id is MinionId => available.includes(id as MinionId));
  return chosen.length ? chosen.slice(0, MAX_LOADOUT) : available.slice(0, MAX_LOADOUT);
});

export function toggleLoadout(id: MinionId): boolean {
  const current = loadout.value;
  if (current.includes(id)) {
    if (current.length > 1) patchSave({ loadout: current.filter((other) => other !== id) });
    return current.length > 1;
  }
  if (current.length >= MAX_LOADOUT) return false;
  patchSave({ loadout: [...current, id] });
  return true;
}

export function buyMinionLevel(id: MinionId): boolean {
  const level = minionLevel(save.value, id);
  const cost = LEVEL_COST[level];
  if (level >= MAX_MINION_LEVEL || cost === undefined || save.value.crystals < cost) return false;
  patchSave({
    crystals: save.value.crystals - cost,
    minionLevels: { ...save.value.minionLevels, [id]: level + 1 },
  });
  return true;
}

export function buyTalent(id: TalentId): boolean {
  const level = talents.value[id];
  const cost = TALENTS[id].cost[level];
  if (level >= TALENTS[id].max || cost === undefined || save.value.crystals < cost) return false;
  patchSave({ crystals: save.value.crystals - cost, talents: { ...save.value.talents, [id]: level + 1 } });
  return true;
}

export function markEnemySeen(id: EnemyId): void {
  if (!save.value.seenEnemies.includes(id)) patchSave({ seenEnemies: [...save.value.seenEnemies, id] });
}

// ─────────────────────────────────── Battle HUD ──────────────────────────────────

export interface UnitPanel {
  id: number;
  minion: MinionId;
  star: number;
  level: number;
  hp: number;
  maxHp: number;
  power: number;
  bonusPercent: number;
  upgradeCost: number | null;
  refund: number;
  priority: TargetPriority;
  x: number;
  y: number;
}

export interface EnemyPanel {
  id: number;
  enemy: EnemyId;
  element: ElementId | null;
  infused: boolean;
  hp: number;
  maxHp: number;
  ward: ElementId | null;
  wardHp: number;
}


export interface MissionStatus {
  mission: MissionDef;
  /** Current count, as the mission's kind measures it. */
  value: number;
  met: boolean;
  /** Paid in an earlier battle. */
  claimed: boolean;
}

export interface BattleResult {
  won: boolean;
  levelId: string;
  stars: number;
  previousStars: number;
  crystals: number;
  wavesSurvived: number;
  newRecord: boolean;
  barrierRatio: number;
  kills: number;
  summons: number;
  reactions: number;
  mvp: MinionId | null;
  unlockedMinion: MinionId | null;
  unlockedSpell: SpellId | null;
  missions: MissionStatus[];
}

/** Written by the battle scene every frame; signals only notify when a value changes. */
export const hud = {
  mana: signal(0),
  barrier: signal(0),
  maxBarrier: signal(100),
  wave: signal(0),
  totalWaves: signal(1),
  /** Whole seconds until the next wave, or null while enemies are still spawning. */
  countdown: signal<number | null>(null),
  canCallWave: signal(false),
  /** Remaining card/spell cooldown as a 0..1 fraction, quantized to 2%. */
  cooldowns: signal<Partial<Record<MinionId | SpellId, number>>>({}),
  traits: signal<Record<TraitId, number>>({ dragon: 0, spirit: 0, guardian: 0 }),
  speed: signal(1),
  paused: signal(false),
  selectedCard: signal<MinionId | null>(null),
  selectedSpell: signal<SpellId | null>(null),
  unit: signal<UnitPanel | null>(null),
  enemy: signal<EnemyPanel | null>(null),
  /** What the next wave brings; empty after the last one. */
  nextFoes: signal<Foe[]>([]),
  /** Snapshot taken when the battle is paused. */
  missions: signal<MissionStatus[]>([]),
  summonCount: signal(0),
  result: signal<BattleResult | null>(null),
};

export interface Banner {
  key: number;
  text: string;
  tone: 'wave' | 'boss';
}
export const banner = signal<Banner | null>(null);
export const toast = signal<{ key: number; text: string } | null>(null);

let messageKey = 0;
let toastTimer = 0;
let bannerTimer = 0;

export function showToast(text: string): void {
  toast.value = { key: ++messageKey, text };
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (toast.value = null), 1800);
}

export function showBanner(text: string, tone: Banner['tone']): void {
  banner.value = { key: ++messageKey, text, tone };
  clearTimeout(bannerTimer);
  bannerTimer = window.setTimeout(() => (banner.value = null), 2400);
}

export function resetHud(): void {
  hud.selectedCard.value = null;
  hud.selectedSpell.value = null;
  hud.unit.value = null;
  hud.enemy.value = null;
  hud.nextFoes.value = [];
  hud.missions.value = [];
  hud.result.value = null;
  hud.paused.value = false;
  hud.summonCount.value = 0;
  hud.cooldowns.value = {};
  hud.traits.value = { dragon: 0, spirit: 0, guardian: 0 };
  banner.value = null;
  toast.value = null;
}
