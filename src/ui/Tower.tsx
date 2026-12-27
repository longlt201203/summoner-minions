import { playSfx } from '../audio/sfx';
import { TALENT_ORDER, TALENTS } from '../data/spells';
import { openMenu } from '../game';
import { TALENT_TEXT } from '../i18n/content';
import { T } from '../i18n/ui';
import { buyTalent, save, showToast, talents } from '../state/store';
import { Page } from './common';
import { Icon, TALENT_ICON } from './icons';

function Buy({ cost, onBuy }: { cost: number | undefined; onBuy: () => boolean }) {
  if (cost === undefined) return <span class="maxed">{T.maxLevel}</span>;
  const affordable = save.value.crystals >= cost;
  return (
    <button
      type="button"
      class="btn btn-buy"
      aria-disabled={!affordable}
      aria-label={`${T.upgrade}, ${cost} ${T.crystals}`}
      onClick={() => {
        if (onBuy()) {
          playSfx('buy');
          return;
        }
        playSfx('deny');
        showToast(T.notEnoughCrystals);
      }}
    >
      <Icon name="crystal" /><span>{cost}</span>
    </button>
  );
}

const Pips = ({ level, max }: { level: number; max: number }) => (
  <span class="pips" aria-hidden="true">{Array.from({ length: max }, (_, i) => <i key={i} class={i < level ? 'on' : ''} />)}</span>
);

export function Tower() {
  return (
    <Page title={T.tower} onBack={() => openMenu('map')} class="tower" scenery="hillsideTwilight">
      <section class="sheet">
        <h2>{T.talents}</h2>
        <ul class="talents">
          {TALENT_ORDER.map((id) => {
            const level = talents.value[id];
            const { max, cost } = TALENTS[id];
            return (
              <li key={id}>
                <Icon name={TALENT_ICON[id]} />
                <div>
                  <h3>{TALENT_TEXT[id].name}</h3>
                  <p>{TALENT_TEXT[id].effect(Math.min(max, level + 1))}</p>
                  <Pips level={level} max={max} />
                </div>
                <Buy cost={level >= max ? undefined : cost[level]} onBuy={() => buyTalent(id)} />
              </li>
            );
          })}
        </ul>
      </section>
    </Page>
  );
}
