import Phaser from 'phaser';
import { setMood } from './audio/music';
import { playSfx } from './audio/sfx';
import { RENDER_SCALE, STAGE_H, STAGE_W } from './core/constants';
import { minionLevel } from './core/save';
import type { MinionId } from './core/types';
import { getLevel } from './data/levels';
import { MISSION_REWARD, missionKey, missionMet } from './data/missions';
import { MINION_ORDER } from './data/minions';
import { INTRO, OUTRO, type DialogueLine } from './i18n/dialogues';
import { BattleSim } from './sim/BattleSim';
import {
  dialogue, hud, loadout, patchSave, resetHud, save, screen, spells, talents, type BattleResult, type MissionStatus,
} from './state/store';
import { BattleScene, type BattleSceneData } from './view/BattleScene';
import { BootScene } from './view/BootScene';
import { MenuScene } from './view/MenuScene';

const STAR_REWARD = 35;
const REPLAY_REWARD = 12;
const ENDLESS_REWARD_PER_WAVE = 6;

let game: Phaser.Game | null = null;
let sim: BattleSim | null = null;

/** Null until the battle scene has finished loading, so early input cannot outrun the view. */
export const battle = (): BattleSim | null => (game?.scene.isActive('battle') ? sim : null);
export const battleScene = (): BattleScene | null =>
  game && battle() ? (game.scene.getScene('battle') as BattleScene) : null;

export function createGame(parent: string): void {
  game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: STAGE_W * RENDER_SCALE,
    height: STAGE_H * RENDER_SCALE,
    backgroundColor: '#0d0f2e',
    // The stage element handles letterboxing; the canvas simply fills it.
    scale: { mode: Phaser.Scale.NONE },
    render: { antialias: true, powerPreference: 'high-performance' },
    input: { keyboard: false },
    disableContextMenu: true,
    banner: false,
    scene: [BootScene, MenuScene, BattleScene],
  });
  game.events.once('assets-ready', () => {
    game?.scene.stop('boot');
    refreshScale();
    openMenu('title');
  });
}

/** Keeps Phaser's pointer mapping in step with CSS-driven canvas size changes. */
export const refreshScale = (): void => {
  game?.scale.refresh();
};

export function clientToStage(clientX: number, clientY: number): { x: number; y: number } {
  const rect = document.getElementById('game')!.getBoundingClientRect();
  return { x: ((clientX - rect.left) / rect.width) * STAGE_W, y: ((clientY - rect.top) / rect.height) * STAGE_H };
}

export function openMenu(name: 'title' | 'map' | 'tower' | 'codex' | 'talk'): void {
  sim = null;
  resetHud();
  setMood('calm');
  if (game?.scene.isActive('battle') || game?.scene.isPaused('battle')) game.scene.stop('battle');
  if (!game?.scene.isActive('menu')) game?.scene.start('menu');
  screen.value = { name };
}

function tell(key: string, lines: DialogueLine[] | undefined, then: () => void): void {
  if (!lines || save.value.seenDialogues.includes(key)) {
    then();
    return;
  }
  dialogue.value = {
    lines,
    done: () => {
      dialogue.value = null;
      patchSave({ seenDialogues: [...save.value.seenDialogues, key] });
      then();
    },
  };
}

/** Shows a scene again from the journal, without touching the save. */
export function replayStory(lines: DialogueLine[]): void {
  dialogue.value = { lines, done: () => (dialogue.value = null) };
}

function missionReport(current: BattleSim): MissionStatus[] {
  const { level, tally } = current;
  return level.missions.map((mission) => ({
    mission, value: tally[mission.kind], met: missionMet(mission, tally),
    claimed: save.value.missions.includes(missionKey(level.id, mission)),
  }));
}

export function startBattle(levelId: string): void {
  tell(`intro:${levelId}`, INTRO[levelId], () => {
    resetHud();
    sim = new BattleSim({
      level: getLevel(levelId),
      loadout: loadout.value,
      spells: spells.value,
      minionLevels: Object.fromEntries(MINION_ORDER.map((id) => [id, minionLevel(save.value, id)])),
      talents: talents.value,
      seed: Date.now() >>> 0,
    });
    const data: BattleSceneData = { sim, onEnd: (won) => settle(levelId, won) };
    game?.scene.stop('menu');
    game?.scene.stop('battle');
    game?.scene.start('battle', data);
    screen.value = { name: 'battle', levelId };
  });
}

export function setPaused(paused: boolean): void {
  if (!sim || sim.outcome !== 'running' || hud.paused.value === paused) return;
  if (paused && !game?.scene.isActive('battle')) return;
  if (paused) hud.missions.value = missionReport(sim);
  hud.paused.value = paused;
  if (paused) game?.scene.pause('battle');
  else game?.scene.resume('battle');
}

/** Awards stars, crystals, missions and unlocks, then shows the result panel. */
function settle(levelId: string, won: boolean): void {
  if (!sim) return;
  const level = getLevel(levelId);
  const ratio = sim.barrier / sim.maxBarrier;
  const previousStars = save.value.stars[levelId] ?? 0;
  const stars = !won || level.endless ? 0 : ratio >= 0.9 ? 3 : ratio >= 0.5 ? 2 : 1;
  const firstClear = won && previousStars === 0;
  // The wave that broke the barrier was not survived.
  const wavesSurvived = Math.max(0, won ? sim.waveIndex + 1 : sim.waveIndex);
  // Missions only count on a victory, so limits such as "lose no minion" cannot be met by giving up.
  const missions = won ? missionReport(sim) : [];
  const earned = missions.filter(({ met, claimed }) => met && !claimed);
  const crystals = level.endless
    ? wavesSurvived * ENDLESS_REWARD_PER_WAVE
    : won
      ? Math.max(0, stars - previousStars) * STAR_REWARD + (firstClear ? level.crystals : REPLAY_REWARD)
        + earned.length * MISSION_REWARD
      : 0;
  const newRecord = !!level.endless && wavesSurvived > save.value.endlessBest;
  const ranking = (Object.entries(sim.stats.damage) as [MinionId, number][]).sort((a, b) => b[1] - a[1]);

  const result: BattleResult = {
    won, levelId, stars, previousStars, crystals, wavesSurvived, newRecord,
    barrierRatio: ratio, kills: sim.stats.kills, summons: sim.stats.summons, reactions: sim.stats.reactions,
    mvp: ranking[0]?.[0] ?? null,
    unlockedMinion: firstClear ? level.unlocks ?? null : null,
    unlockedSpell: firstClear ? level.unlocksSpell ?? null : null,
    missions,
  };

  const current = loadout.value;
  patchSave({
    crystals: save.value.crystals + crystals,
    ...(level.endless
      ? { endlessBest: Math.max(save.value.endlessBest, wavesSurvived) }
      : { stars: { ...save.value.stars, [levelId]: Math.max(previousStars, stars) } }),
    missions: [...save.value.missions, ...earned.map(({ mission }) => missionKey(levelId, mission))],
    // Slot a newly earned minion straight into a loadout that still has room.
    ...(result.unlockedMinion && current.length < 8 ? { loadout: [...current, result.unlockedMinion] } : {}),
  });

  const reveal = () => {
    hud.result.value = result;
    if (result.unlockedMinion || result.unlockedSpell) playSfx('starUp');
  };
  if (won) tell(`outro:${levelId}`, OUTRO[levelId], reveal);
  else reveal();
}
