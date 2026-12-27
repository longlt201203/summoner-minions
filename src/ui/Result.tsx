import { ENDLESS_LEVEL, LEVELS } from '../data/levels';
import { openMenu, startBattle } from '../game';
import { LEVEL_TEXT, MINION_TEXT, SPELL_TEXT } from '../i18n/content';
import { T } from '../i18n/ui';
import { MISSION_REWARD } from '../data/missions';
import { hud, resetHud, screen } from '../state/store';
import { Button, Crystals, MinionIcon, Mission, Modal, SpellArt, Stars } from './common';

export function Result() {
  const result = hud.result.value;
  if (!result) return null;
  const endless = result.levelId === ENDLESS_LEVEL.id;
  const next = result.won ? LEVELS[LEVELS.findIndex((level) => level.id === result.levelId) + 1] : undefined;
  const goNext = () => {
    if (!next) return;
    openMenu('map');
    resetHud();
    screen.value = { name: 'prep', levelId: next.id };
  };
  const face = result.won ? 'joy' : endless && result.newRecord ? 'happy' : 'worried';

  return (
    <Modal label={result.won ? T.victory : T.defeat} class={`result ${result.won ? 'result-won' : ''}`}>
      <div class="result-portrait">
        <img src={`${import.meta.env.BASE_URL}main-character/${face}.png`} alt="" />
      </div>
      <div class="result-body">
        <h2>{result.won ? T.victory : T.defeat}</h2>
        <p class="result-level">{LEVEL_TEXT[result.levelId]!.name}</p>
        {result.won && <Stars count={result.stars} />}
        {endless && <p class="result-endless">{T.endlessOver(result.wavesSurvived)}{result.newRecord && <b> {T.newRecord}</b>}</p>}
        <dl>
          <dt>{T.statKills}</dt><dd>{result.kills}</dd>
          <dt>{T.statSummons}</dt><dd>{result.summons}</dd>
          <dt>{T.statReactions}</dt><dd>{result.reactions}</dd>
          {result.won && <><dt>{T.statBarrier}</dt><dd>{Math.round(result.barrierRatio * 100)}%</dd></>}
          {result.mvp && (
            <><dt class="mvp-label">{T.mvp}</dt><dd class="mvp"><MinionIcon id={result.mvp} size={26} />{MINION_TEXT[result.mvp].name}</dd></>
          )}
        </dl>
        {result.missions.length > 0 && (
          <ul class="missions" aria-label={T.missions}>
            {result.missions.map(({ mission, met, claimed }) => (
              <Mission key={mission.kind} mission={mission} done={met || claimed} note={met && !claimed ? T.missionPaid(MISSION_REWARD) : undefined} />
            ))}
          </ul>
        )}
        {result.crystals > 0 && <p class="earned">+<Crystals amount={result.crystals} /></p>}
        {(result.unlockedMinion || result.unlockedSpell) && (
          <div class="unlocks">
            <h3>{T.unlocked}</h3>
            {result.unlockedMinion && (
              <p><MinionIcon id={result.unlockedMinion} size={54} /><span><b>{MINION_TEXT[result.unlockedMinion].name}</b>{MINION_TEXT[result.unlockedMinion].ability}</span></p>
            )}
            {result.unlockedSpell && (
              <p><SpellArt id={result.unlockedSpell} /><span><b>{SPELL_TEXT[result.unlockedSpell].name}</b>{SPELL_TEXT[result.unlockedSpell].effect}</span></p>
            )}
          </div>
        )}
        {!result.won && !endless && <p class="hint">{T.defeatHint}</p>}
        <footer>
          {next ? (
            <Button kind="primary" onClick={goNext}>{T.nextLevel}</Button>
          ) : (
            <Button kind="primary" onClick={() => startBattle(result.levelId)}>{T.retry}</Button>
          )}
          {!result.won && <Button onClick={() => openMenu('tower')}>{T.tower}</Button>}
          <Button onClick={() => openMenu('map')}>{T.toMap}</Button>
        </footer>
      </div>
    </Modal>
  );
}
