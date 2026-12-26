import { useEffect, useRef, useState } from 'preact/hooks';
import { playSfx, type SoundName } from '../audio/sfx';
import { bondProgress, MAX_BOND, TOUCH_SPOTS, type TouchSpot } from '../data/bond';
import type { SceneryId } from '../data/scenery';
import { openMenu } from '../game';
import { CAT, HERO, LEVEL_TEXT } from '../i18n/content';
import type { DialogueLine, Expression } from '../i18n/dialogues';
import {
  FIRST_MEETING, GREETINGS, IDLE_LINES, LEVEL_UP_LINES, LONG_AWAY, TALKS, TOO_MANY_TOUCHES, TOUCH_LABEL, TOUCH_LINES,
  type Talk as Topic,
} from '../i18n/talks';
import { T } from '../i18n/ui';
import { bondLevel, daysAway, finishTalk, touch, visit } from '../state/bond';
import { minions, save } from '../state/store';
import { openCharacterLore } from './Codex';
import { Art, Button, Page } from './common';
import { Icon } from './icons';
import { TypedLine, useTyping } from './typing';

const IDLE_DELAY_MS = 16_000;
const POKES_BEFORE_TEASING = 5;
const LONG_AWAY_DAYS = 3;
const FACES: Expression[] = ['smile', 'happy', 'serious', 'alert', 'worried', 'shocked', 'gentle', 'joy'];
const TOUCH_SOUND: Record<TouchSpot, SoundName> = { hat: 'light', cat: 'heal', staff: 'mana', hand: 'select' };

const DAY_PARTS: { until: number; part: keyof typeof GREETINGS; scenery: SceneryId }[] = [
  { until: 5, part: 'night', scenery: 'lavenderNight' },
  { until: 11, part: 'morning', scenery: 'sunnyForest' },
  { until: 16, part: 'day', scenery: 'flowerMeadow' },
  { until: 19, part: 'evening', scenery: 'mountainSunset' },
  { until: 24, part: 'night', scenery: 'lavenderNight' },
];
const dayPart = () => DAY_PARTS.find(({ until }) => new Date().getHours() < until)!;

const faceUrl = (face: Expression) => `${import.meta.env.BASE_URL}main-character/${face}.png`;

/** Random pick that avoids repeating the line already on screen. */
function pick(lines: DialogueLine[], current?: DialogueLine): DialogueLine {
  const fresh = lines.filter((line) => line !== current);
  return fresh[Math.floor(Math.random() * fresh.length)] ?? lines[0]!;
}

const withLevelUp = (lines: DialogueLine[], level: number | null): DialogueLine[] =>
  level ? [...lines, ...(LEVEL_UP_LINES[level] ?? [])] : lines;

function greeting(): DialogueLine {
  const away = daysAway();
  if (away === null) return FIRST_MEETING;
  return away >= LONG_AWAY_DAYS ? LONG_AWAY : pick(GREETINGS[dayPart().part]);
}

/** What still has to happen before a topic opens, or null when it is open. */
function requirement(topic: Topic): string | null {
  if (bondLevel.value < topic.bond) return T.needBond(topic.bond);
  if (topic.after && !(save.value.stars[topic.after] ?? 0)) return T.needLevel(LEVEL_TEXT[topic.after]!.name);
  return null;
}

function BondCard() {
  const level = bondLevel.value;
  const progress = bondProgress(save.value.bond);
  return (
    <section class="bond sheet" aria-label={`${T.bond}: ${T.level(level)}`}>
      <span class="hearts" aria-hidden="true">
        {Array.from({ length: MAX_BOND }, (_, i) => <Icon key={i} name="heart" class={i < level ? 'on' : ''} />)}
      </span>
      <div>
        <b>{level === MAX_BOND ? T.bondMax : `${T.bond}: ${T.level(level)}`}</b>
        <div class="meter meter-bond"><i style={{ transform: `scaleX(${progress})` }} /></div>
      </div>
      <Button kind="small" icon="book" onClick={openCharacterLore}>{T.readLore}</Button>
    </section>
  );
}

interface Scene {
  lines: DialogueLine[];
  index: number;
  /** Set while a topic waits for the player's reply after its last line. */
  topic: Topic | null;
}

export function Talk() {
  const [scene, setScene] = useState<Scene>({ lines: [], index: 0, topic: null });
  const [hearts, setHearts] = useState<{ key: number; spot: TouchSpot } | null>(null);
  const [{ scenery }] = useState(dayPart);
  const portrait = useRef<HTMLImageElement>(null);
  const pokes = useRef(0);

  const line = scene.lines[scene.index];
  const { shown, done, finish } = useTyping(line);
  const last = scene.index >= scene.lines.length - 1;
  const idle = !scene.topic && last;
  const choosing = !!scene.topic && last && done;

  const say = (lines: DialogueLine[], topic: Topic | null = null) => setScene({ lines, index: 0, topic });
  const cheer = (spot: TouchSpot) => {
    if (!save.value.settings.reducedMotion) setHearts((old) => ({ key: (old?.key ?? 0) + 1, spot }));
  };
  const hop = () => {
    if (save.value.settings.reducedMotion) return;
    portrait.current?.animate(
      [{ transform: 'none' }, { transform: 'scale(1.02, 0.97)' }, { transform: 'translateY(-14px) scale(0.99, 1.02)' }, { transform: 'none' }],
      { duration: 380, easing: 'ease-out' },
    );
  };

  useEffect(() => {
    // Expressions swap mid-sentence, so have them all decoded first.
    for (const face of FACES) new Image().src = faceUrl(face);
    const hello = greeting();
    const { gained, levelUp } = visit();
    say(withLevelUp([hello], levelUp));
    if (gained) cheer('hat');
  }, []);

  // Small talk when the player just keeps her company.
  useEffect(() => {
    if (!idle || !line) return;
    const timer = window.setTimeout(() => {
      const available = IDLE_LINES.filter(({ minion }) => !minion || minions.value.includes(minion));
      say([pick(available.map((entry) => entry.line), line)]);
    }, IDLE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [scene]);

  const advance = () => {
    if (!done) return finish();
    if (last) return;
    playSfx('tap');
    setScene({ ...scene, index: scene.index + 1 });
  };

  const poke = (spot: TouchSpot) => {
    playSfx(TOUCH_SOUND[spot]);
    hop();
    const { gained, levelUp } = touch(spot);
    if (gained || spot === 'cat') cheer(spot);
    pokes.current += 1;
    const teased = !gained && pokes.current % POKES_BEFORE_TEASING === 0;
    say(withLevelUp([pick(teased ? TOO_MANY_TOUCHES : TOUCH_LINES[spot], line)], levelUp));
  };

  const start = (topic: Topic) => {
    pokes.current = 0;
    say(topic.lines, topic);
  };

  const answer = (topic: Topic, reply: DialogueLine[]) => {
    playSfx('select');
    hop();
    const { gained, levelUp } = finishTalk(topic.id);
    if (gained) cheer('hat');
    say(withLevelUp(reply, levelUp));
  };

  return (
    <Page title={T.talk} onBack={() => openMenu('title')} class="talk" scenery={scenery} bright>
      <div class="talk-witch">
        <img ref={portrait} src={faceUrl(line?.face ?? 'smile')} alt={HERO} draggable={false} />
        {TOUCH_SPOTS.map((spot) => (
          <button
            key={spot}
            type="button"
            class={`touch touch-${spot}`}
            aria-label={TOUCH_LABEL[spot]}
            title={TOUCH_LABEL[spot]}
            disabled={!idle}
            onClick={() => poke(spot)}
          />
        ))}
        {hearts && (
          <span key={hearts.key} class={`love love-${hearts.spot}`} aria-hidden="true">
            <Icon name="heart" /><Icon name="heart" /><Icon name="heart" />
          </span>
        )}
      </div>

      <div class="talk-side">
        <BondCard />
        {line && (
          <button type="button" class="bubble sheet" onClick={advance}>
            <span class="speaker">
              {line.speaker === 'cat' && <span class="face face-cat" aria-hidden="true" />}
              {line.speaker === 'hero' ? HERO : CAT}
            </span>
            <TypedLine text={line.text} shown={shown} />
            {!last && <span class="advance">{T.next}</span>}
          </button>
        )}
        {choosing && (
          <section class="replies" aria-label={T.yourReply}>
            {scene.topic!.choices.map(({ text, reply }) => (
              <button key={text} type="button" class="reply" onClick={() => answer(scene.topic!, reply)}>{text}</button>
            ))}
          </section>
        )}
        {idle && (
          <section class="topics sheet">
            <h2>{T.topics}</h2>
            <p class="hint">{T.touchHint}</p>
            <ul>
              {TALKS.map((topic) => {
                const missing = requirement(topic);
                const heard = save.value.talks.includes(topic.id);
                return (
                  <li key={topic.id}>
                    <button
                      type="button"
                      class="topic"
                      disabled={!!missing}
                      onClick={() => {
                        playSfx('tap');
                        start(topic);
                      }}
                    >
                      {missing ? <Icon name="padlock" /> : heard ? <Icon name="talk" /> : <Art name="quest_available" />}
                      <span>
                        <b>{missing ? '???' : topic.title}</b>
                        {(missing || !heard) && <small>{missing ?? T.newTopic}</small>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </Page>
  );
}
