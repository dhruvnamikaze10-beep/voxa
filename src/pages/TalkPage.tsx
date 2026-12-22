import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { Course, DialogueTurn, Mission, Unit } from '../types';
import { getExtras } from '../data/extras';
import { missionUnlocked } from '../lib/drills';
import ProgressBar from '../components/ProgressBar';
import { MicButton, SpeakerIcon } from '../components/MicCheck';
import { useSpeechInput } from '../hooks/useSpeechInput';
import { useVoice } from '../hooks/useVoice';
import { canTypeTarget, findUnit, isSpaceless, nodeStatus } from '../lib/course';
import { formatDuration } from '../lib/date';
import { playSfx } from '../lib/sfx';
import {
  LISTEN_ERROR_MESSAGES,
  scorePronunciation,
  type ListenErrorCode,
  type PronunciationScore,
  type WordScore,
} from '../lib/speech';
import { acceptAnswer, shuffle, tokenize } from '../lib/text';
import { useActiveCourse, useAppState, useDispatch } from '../store/AppStore';
import { speakingAvailable } from '../store/selectors';
import { sessionXp } from '../store/state';
import './TalkPage.css';

/** Failed attempts on a line before "Hear it" / "Skip line" appear. */
const HELP_AFTER = 3;

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// ─── Route component: lookups + guards ───────────────────────────────────────

export default function TalkPage() {
  const { unitId = '' } = useParams();
  const [params] = useSearchParams();
  const active = useActiveCourse();
  const navigate = useNavigate();

  if (!active) {
    return (
      <TalkNotice emoji="🧭" title="No course yet" body="Pick a language first, then come back to chat with your coach.">
        <Link className="btn btn-primary" to="/welcome">
          Get started
        </Link>
      </TalkNotice>
    );
  }

  const { course, progress } = active;
  const unit = findUnit(course, unitId);
  if (!unit) {
    return (
      <TalkNotice emoji="🔎" title="Conversation not found" body="We couldn't find that conversation. It may belong to another course.">
        <Link className="btn btn-primary" to="/learn">
          Back to learning
        </Link>
      </TalkNotice>
    );
  }

  const nodeId = `${unit.id}:talk`;
  if (nodeStatus(course, progress.completed, nodeId) === 'locked') {
    return (
      <TalkNotice
        emoji="🔒"
        title="Not unlocked yet"
        body={`Finish the lessons in “${unit.title}” to unlock this conversation.`}
      >
        <button type="button" className="btn btn-primary" onClick={() => navigate('/learn')}>
          Back to the path
        </button>
      </TalkNotice>
    );
  }

  const mission = params.get('mode') === 'mission' ? getExtras(course.id).missions[unit.id] : undefined;
  if (mission && !missionUnlocked(unit.id, progress.completed)) {
    return (
      <TalkNotice
        emoji="🎯"
        title="Do the guided version first"
        body={`Finish the “${unit.dialogue.title}” conversation once with help, then try it from memory as a mission.`}
      >
        <Link className="btn btn-primary" to={`/talk/${unit.id}`}>
          Start the guided conversation
        </Link>
      </TalkNotice>
    );
  }

  return (
    <TalkConversation
      key={`${course.id}:${unit.id}:${mission ? 'mission' : 'guided'}`}
      course={course}
      unit={unit}
      nodeId={nodeId}
      mission={mission}
    />
  );
}

function TalkNotice(props: { emoji: string; title: string; body: string; children: ReactNode }) {
  return (
    <main className="talk talk-notice-wrap">
      <section className="card talk-notice">
        <span className="talk-notice-emoji" aria-hidden="true">
          {props.emoji}
        </span>
        <h1>{props.title}</h1>
        <p className="muted">{props.body}</p>
        {props.children}
      </section>
    </main>
  );
}

// ─── Conversation ────────────────────────────────────────────────────────────

interface Bubble {
  id: number;
  speaker: 'coach' | 'you';
  text: string;
  translation: string;
  romanization?: string;
  score?: number;
  skipped?: boolean;
  typed?: boolean;
}

interface Summary {
  xp: number;
  lines: number;
  accuracy: number;
  seconds: number;
  mistakes: number;
  /** Mission mode: lines said without any hint. */
  unaided?: number;
}

interface Attempt {
  score: PronunciationScore;
  /** Colouring against the line as displayed. */
  words: WordScore[];
}

function TalkConversation({ course, unit, nodeId, mission }: { course: Course; unit: Unit; nodeId: string; mission?: Mission }) {
  const state = useAppState();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { say } = useVoice();
  const speech = useSpeechInput(course.speechLang);
  const spaceless = isSpaceless(course);
  const showRomaji = state.settings.showRomanization;
  const { dialogue } = unit;
  const turns = dialogue.turns;
  const youTotal = turns.filter((t) => t.speaker === 'you').length;

  const [phase, setPhase] = useState<'intro' | 'talking' | 'done'>('intro');
  const [typeMode, setTypeMode] = useState(() => !speakingAvailable(state));
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  /** Index of the learner turn waiting for an answer. */
  const [current, setCurrent] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [coachSpeaking, setCoachSpeaking] = useState(false);
  const [fails, setFails] = useState(0);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [typeFeedback, setTypeFeedback] = useState('');
  const [micError, setMicError] = useState<ListenErrorCode | null>(null);
  const [revealWords, setRevealWords] = useState(false);
  // Mission mode: the learner sees only the goal; the English line is a first hint.
  const [revealMeaning, setRevealMeaning] = useState(!mission);
  const hintedRef = useRef(false);
  const unaidedRef = useRef(0);
  const youIndex = (turnIndex: number) => turns.slice(0, turnIndex).filter((t) => t.speaker === 'you').length;
  const showWords = () => {
    hintedRef.current = true;
    setRevealWords(true);
  };
  const showMeaning = () => {
    hintedRef.current = true;
    setRevealMeaning(true);
  };
  const [shownTranslations, setShownTranslations] = useState<ReadonlySet<number>>(() => new Set());
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const aliveRef = useRef(true);
  const speechStateRef = useRef(speech.state);
  useEffect(() => {
    speechStateRef.current = speech.state;
  }, [speech.state]);
  const startRef = useRef(0);
  const mistakesRef = useRef(0);
  const firstTryRef = useRef(0);
  const linesRef = useRef(0);
  const finishedRef = useRef(false);
  const nextIdRef = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  // Keep the newest message / prompt in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [bubbles.length, current, attempt, typeFeedback]);

  function addBubble(b: Omit<Bubble, 'id'>) {
    const id = nextIdRef.current++;
    setBubbles((prev) => [...prev, { ...b, id }]);
  }

  function finish() {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const seconds = Math.max(1, Math.round((Date.now() - startRef.current) / 1000));
    const mistakes = mistakesRef.current;
    const accuracy = youTotal ? firstTryRef.current / youTotal : 1;
    if (mission) {
      // A mission doesn't move the path; it records how much was said from memory.
      dispatch({ type: 'finish-session', mode: 'talk', accuracy, mistakes, seconds });
      dispatch({ type: 'mission-done', unitId: unit.id, unaided: youTotal ? unaidedRef.current / youTotal : 0 });
    } else {
      dispatch({ type: 'finish-session', mode: 'talk', nodeId, accuracy, mistakes, seconds });
    }
    playSfx('complete');
    setSummary({
      xp: sessionXp('talk', mistakes),
      lines: linesRef.current,
      accuracy,
      seconds,
      mistakes,
      unaided: mission ? unaidedRef.current : undefined,
    });
    setCurrent(null);
    setProgress(turns.length);
    setPhase('done');
    setAnnouncement('Conversation complete!');
  }

  /** Play coach turns from `index` until the learner's next turn (or the end). */
  async function runFrom(index: number) {
    let i = index;
    while (i < turns.length && turns[i].speaker === 'coach') {
      const t = turns[i];
      addBubble({ speaker: 'coach', text: t.text, translation: t.translation, romanization: t.romanization });
      setCoachSpeaking(true);
      await say(t.text, { voice: 'partner' });
      if (!aliveRef.current) return;
      setCoachSpeaking(false);
      i++;
      setProgress(i);
      await wait(350);
      if (!aliveRef.current) return;
    }
    if (i >= turns.length) {
      finish();
      return;
    }
    setCurrent(i);
    setFails(0);
    setAttempt(null);
    setTypeFeedback('');
    setMicError(null);
    setRevealWords(false);
    setRevealMeaning(!mission);
    hintedRef.current = false;
    setAnnouncement(mission ? `Your turn. Goal: ${mission.intents[youIndex(i)] ?? turns[i].translation}` : `Your turn. Say: ${turns[i].translation}`);
  }

  function start() {
    startRef.current = Date.now();
    setPhase('talking');
    void runFrom(0);
  }

  function completeTurn(index: number, opts: { score?: number; skipped?: boolean; typed?: boolean; firstTry: boolean }) {
    const t = turns[index];
    addBubble({
      speaker: 'you',
      text: t.text,
      translation: t.translation,
      romanization: t.romanization,
      score: opts.score,
      skipped: opts.skipped,
      typed: opts.typed,
    });
    if (!opts.skipped) linesRef.current++;
    if (!opts.skipped && !hintedRef.current) unaidedRef.current++;
    if (opts.firstTry && !opts.skipped) firstTryRef.current++;
    setCurrent(null);
    setAttempt(null);
    setTypeFeedback('');
    setProgress(index + 1);
    void runFrom(index + 1);
  }

  async function pressMic() {
    if (current === null) return;
    if (speech.state === 'listening') {
      speech.stop();
      return;
    }
    const idx = current;
    const turn = turns[idx];
    setMicError(null);
    const outcome = await speech.start();
    if (!aliveRef.current) return;
    if (outcome.error) {
      if (outcome.error === 'aborted') return;
      // Mic problems and silence don't count as attempts.
      setMicError(outcome.error);
      setAnnouncement(LISTEN_ERROR_MESSAGES[outcome.error]);
      return;
    }
    const score = scorePronunciation(outcome.transcripts, [turn.text, ...(turn.altTexts ?? [])], spaceless);
    if (score.passed) {
      playSfx('correct');
      dispatch({ type: 'spoke' });
      setAnnouncement(`Great! ${score.score} percent.`);
      completeTurn(idx, { score: score.score, firstTry: fails === 0 });
      return;
    }
    mistakesRef.current++;
    const display = scorePronunciation(outcome.transcripts, [turn.text], spaceless);
    setAttempt({ score, words: display.words });
    setFails((f) => f + 1);
    playSfx('wrong');
    setAnnouncement(`${score.score} percent. I heard: ${score.heard || 'nothing clear'}. Listen and try again.`);
    await wait(350);
    // Not if the learner already opened the mic again: it would hear the coach.
    if (!aliveRef.current || speechStateRef.current === 'listening') return;
    void say(turn.text, { slow: true });
  }

  /** Grade a typed / tiled line. Returns true when accepted. */
  function submitTyped(response: string): boolean {
    if (current === null) return false;
    const idx = current;
    const turn = turns[idx];
    const res = acceptAnswer(response, [turn.text, ...(turn.altTexts ?? [])], course.id, spaceless);
    if (res.quality !== 'wrong') {
      playSfx('correct');
      setAnnouncement('Correct!');
      completeTurn(idx, { typed: true, firstTry: fails === 0 });
      return true;
    }
    mistakesRef.current++;
    const nextFails = fails + 1;
    setFails(nextFails);
    if (nextFails >= HELP_AFTER) showWords();
    const msg = nextFails >= HELP_AFTER ? 'Not quite. Copy the words shown above.' : 'Not quite. Listen and try again.';
    setTypeFeedback(msg);
    setAnnouncement(msg);
    playSfx('wrong');
    void say(turn.text, { slow: true });
    return false;
  }

  function skipLine() {
    if (current === null || speech.state !== 'idle') return;
    completeTurn(current, { skipped: true, firstTry: false });
  }

  function cantSpeakNow() {
    speech.abort();
    dispatch({ type: 'pause-speaking' });
    setTypeMode(true);
    setMicError(null);
    setAttempt(null);
    setAnnouncement('Speaking paused. Type your lines instead.');
  }

  function requestQuit() {
    if (phase === 'talking') setConfirmQuit(true);
    else navigate('/learn');
  }

  function quit() {
    speech.abort();
    navigate('/learn');
  }

  function toggleTranslation(id: number) {
    setShownTranslations((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const turn: DialogueTurn | null = current !== null ? turns[current] : null;
  const listening = speech.state === 'listening';

  return (
    <main className="talk">
      <header className="talk-header">
        <button type="button" className="icon-btn talk-close" onClick={requestQuit} aria-label="Quit conversation">
          <span aria-hidden="true">✕</span>
        </button>
        <div className="talk-progress">
          <ProgressBar value={turns.length ? progress / turns.length : 0} />
          <span className="sr-only">
            {progress} of {turns.length} lines done
          </span>
        </div>
      </header>

      {phase === 'intro' && (
        <section className="card talk-scene" aria-labelledby="talk-scene-title">
          <span className="talk-scene-emoji" aria-hidden="true">
            💬
          </span>
          <span className="chip">
            {course.flag} {unit.title}
          </span>
          <h1 id="talk-scene-title">{mission ? `Mission: ${dialogue.title}` : dialogue.title}</h1>
          <p className="talk-scene-text">{dialogue.scene}</p>
          {mission && (
            <div className="talk-mission">
              <p className="talk-mission-cando">
                <span aria-hidden="true">🎯</span> {mission.canDo}
              </p>
              <p className="muted">
                This time you only see your goal, like in a real conversation. Say it your own way from memory. Stuck? Open a
                hint: first the English, then the words.
              </p>
            </div>
          )}
          <p className="muted">
            {youTotal} {youTotal === 1 ? 'line' : 'lines'} for you to {typeMode ? 'answer' : 'say out loud'} · about{' '}
            {Math.max(1, Math.round(turns.length / 3))} min
          </p>
          {typeMode && (
            <p className="talk-note" role="note">
              {!speech.supported ? 'Your browser can’t listen, so you’ll ' : 'Speaking is off for now, so you’ll '}
              {canTypeTarget(course) ? 'type' : 'build'} your lines instead. You’ll still hear the coach.
            </p>
          )}
          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={start}>
            Start conversation
          </button>
        </section>
      )}

      {phase === 'talking' && (
        <>
          <div className="talk-chat" role="log" aria-label="Conversation">
            {bubbles.map((b) =>
              b.speaker === 'coach' ? (
                <div key={b.id} className="talk-row talk-row-coach">
                  <span className="talk-avatar" aria-hidden="true">
                    🙂
                  </span>
                  <div className="talk-bubble talk-bubble-coach">
                    <p className="talk-bubble-text" lang={course.speechLang}>
                      {b.text}
                    </p>
                    {showRomaji && b.romanization && <p className="talk-bubble-romaji">{b.romanization}</p>}
                    <div className="talk-bubble-tools">
                      <button
                        type="button"
                        className="talk-tool"
                        onClick={() => void say(b.text, { voice: 'partner' })}
                        disabled={coachSpeaking || listening}
                        aria-label="Replay this line"
                      >
                        <SpeakerIcon />
                      </button>
                      <button
                        type="button"
                        className="talk-reveal"
                        onClick={() => toggleTranslation(b.id)}
                        aria-expanded={shownTranslations.has(b.id)}
                      >
                        {shownTranslations.has(b.id) ? b.translation : 'Show translation'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div key={b.id} className="talk-row talk-row-you">
                  <div className={`talk-bubble talk-bubble-you${b.skipped ? ' is-skipped' : ''}`}>
                    <p className="talk-bubble-text" lang={course.speechLang}>
                      {b.text}
                    </p>
                    {showRomaji && b.romanization && <p className="talk-bubble-romaji">{b.romanization}</p>}
                    <p className="talk-bubble-meta">
                      {b.skipped ? (
                        'Skipped'
                      ) : (
                        <>
                          <span aria-hidden="true">✓</span> {b.typed ? 'Correct' : `${b.score ?? 100}%`}
                        </>
                      )}
                    </p>
                  </div>
                </div>
              ),
            )}
            {coachSpeaking && (
              <p className="talk-typing muted" aria-hidden="true">
                Coach is speaking…
              </p>
            )}
          </div>

          {turn && current !== null && (
            <section className="card talk-turn" aria-labelledby="talk-turn-label">
              <p id="talk-turn-label" className="talk-turn-label">
                {mission ? 'Your goal:' : `Your turn — ${typeMode ? 'answer with' : 'say'}:`}
              </p>
              {mission && <p className="talk-turn-goal">{mission.intents[youIndex(current)] ?? turn.translation}</p>}
              {revealMeaning ? (
                <p className="talk-turn-meaning">“{turn.translation}”</p>
              ) : (
                <button type="button" className="btn btn-sm talk-show" onClick={showMeaning}>
                  Hint: show the English
                </button>
              )}

              {revealWords ? (
                <div className="talk-turn-words">
                  <p className="talk-turn-text" lang={course.speechLang}>
                    {turn.text}
                  </p>
                  {showRomaji && turn.romanization && <p className="talk-bubble-romaji">{turn.romanization}</p>}
                </div>
              ) : (
                <button type="button" className="btn btn-sm talk-show" onClick={showWords}>
                  Show words
                </button>
              )}

              {typeMode ? (
                <>
                  <TalkTypeAnswer key={current} turn={turn} course={course} onSubmit={submitTyped} />
                  {typeFeedback && (
                    <p className="talk-feedback is-fail" role="alert">
                      {typeFeedback}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <div className="talk-mic">
                    <MicButton state={speech.state} onPress={pressMic} disabled={coachSpeaking} label="Tap and say your line" />
                    <p className={`talk-live${listening ? ' is-on' : ''}`} aria-hidden="true">
                      {listening
                        ? speech.interim || 'Listening…'
                        : speech.state === 'processing'
                          ? 'Checking…'
                          : 'Tap the mic and speak'}
                    </p>
                  </div>

                  {attempt && (
                    <div className="talk-attempt">
                      <ul className={`talk-words${spaceless ? ' is-spaceless' : ''}`} aria-hidden="true">
                        {attempt.words.map((w, i) => (
                          <li key={i} className={`talk-word ${w.matched ? 'is-hit' : 'is-miss'}`} lang={course.speechLang}>
                            {w.word}
                          </li>
                        ))}
                      </ul>
                      <p className="talk-feedback is-fail">
                        <strong>{attempt.score.score}%</strong> · I heard:{' '}
                        <span lang={course.speechLang}>{attempt.score.heard ? `“${attempt.score.heard}”` : '…'}</span>
                      </p>
                      <p className="talk-encourage">Almost! Listen to the coach and try again.</p>
                    </div>
                  )}

                  {micError && (
                    <div className="talk-error" role="alert">
                      <p>{LISTEN_ERROR_MESSAGES[micError]}</p>
                      {micError === 'not-allowed' && (
                        <p className="talk-error-help">
                          Click the lock or mic icon in the address bar and allow the microphone — or keep going by typing.
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}

              <div className="talk-turn-actions">
                {fails >= HELP_AFTER && (
                  <>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        hintedRef.current = true;
                        void say(turn.text, { slow: true });
                      }}
                      disabled={listening}
                    >
                      <SpeakerIcon /> Hear it
                    </button>
                    <button type="button" className="btn btn-sm" onClick={skipLine} disabled={speech.state !== 'idle'}>
                      Skip line
                    </button>
                  </>
                )}
                {!typeMode && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={cantSpeakNow}>
                    Can’t speak now
                  </button>
                )}
              </div>
            </section>
          )}
          <div ref={endRef} />
        </>
      )}

      {phase === 'done' && summary && (
        <section className="card talk-done" aria-labelledby="talk-done-title">
          <span className="talk-done-emoji" aria-hidden="true">
            🎉
          </span>
          <h1 id="talk-done-title">{mission ? 'Mission complete!' : 'Conversation complete!'}</h1>
          <p className="muted">
            {mission && summary.unaided !== undefined
              ? `${summary.unaided} of ${youTotal} lines from memory, no hints. ${
                  summary.unaided === youTotal ? 'You can really do this now!' : 'Try again in a day or two and aim for all of them.'
                }`
              : `You finished “${dialogue.title}”.`}
          </p>
          {!mission && (
            <Link to={`/talk/${unit.id}?mode=mission`} className="btn btn-block talk-mission-next">
              🎯 Now try it from memory
            </Link>
          )}
          <dl className="talk-stats">
            <div className="talk-stat talk-stat-xp">
              <dt>XP</dt>
              <dd>+{summary.xp}</dd>
            </div>
            <div className="talk-stat">
              <dt>{typeMode ? 'Lines answered' : 'Lines spoken'}</dt>
              <dd>
                {summary.lines}/{youTotal}
              </dd>
            </div>
            <div className="talk-stat">
              <dt>Accuracy</dt>
              <dd>{Math.round(summary.accuracy * 100)}%</dd>
            </div>
            <div className="talk-stat">
              <dt>Time</dt>
              <dd>{formatDuration(summary.seconds * 1000)}</dd>
            </div>
          </dl>
          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => navigate('/learn')}>
            Continue
          </button>
        </section>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {confirmQuit && <QuitDialog onStay={() => setConfirmQuit(false)} onQuit={quit} />}
    </main>
  );
}

// ─── Type mode (no mic): free typing for latin scripts, tiles otherwise ──────

function splitTiles(turn: DialogueTurn, course: Course): string[] {
  if (isSpaceless(course)) return Array.from(turn.text).filter((c) => !/[\s。、！？「」・,.!?〜～…]/.test(c));
  return tokenize(turn.text);
}

function shuffledTiles(tiles: string[]): string[] {
  if (tiles.length < 2) return tiles;
  for (let i = 0; i < 5; i++) {
    const s = shuffle(tiles);
    if (s.some((t, k) => t !== tiles[k])) return s;
  }
  return tiles.slice().reverse();
}

function TalkTypeAnswer(props: { turn: DialogueTurn; course: Course; onSubmit: (response: string) => boolean }) {
  const { turn, course, onSubmit } = props;
  const typing = canTypeTarget(course);
  const spaceless = isSpaceless(course);
  const [text, setText] = useState('');
  const [bank] = useState(() => shuffledTiles(splitTiles(turn, course)));
  /** Indices into `bank`, in the order chosen. */
  const [picked, setPicked] = useState<number[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  function submitText(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    if (!onSubmit(text)) inputRef.current?.select();
  }

  function submitTiles() {
    if (!picked.length) return;
    const response = picked.map((i) => bank[i]).join(spaceless ? '' : ' ');
    if (!onSubmit(response)) setPicked([]);
  }

  if (typing) {
    return (
      <form className="talk-type" onSubmit={submitText}>
        <label className="sr-only" htmlFor="talk-type-input">
          Type your line in {course.name}
        </label>
        <input
          id="talk-type-input"
          ref={inputRef}
          className="talk-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          lang={course.speechLang}
          placeholder={`Type in ${course.name}…`}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
        {course.specialChars.length > 0 && (
          <div className="talk-special" aria-label="Special characters">
            {course.specialChars.map((c) => (
              <button
                key={c}
                type="button"
                className="talk-special-key"
                onClick={() => {
                  setText((t) => t + c);
                  inputRef.current?.focus();
                }}
                aria-label={`Insert ${c}`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
        <button type="submit" className="btn btn-primary btn-block" disabled={!text.trim()}>
          Send
        </button>
      </form>
    );
  }

  return (
    <div className="talk-tiles">
      <div className="talk-tiles-answer" aria-label="Your answer">
        {picked.length === 0 && <span className="muted talk-tiles-empty">Tap the tiles in order</span>}
        {picked.map((bi, k) => (
          <button
            key={`${bi}-${k}`}
            type="button"
            className="talk-tile"
            lang={course.speechLang}
            onClick={() => setPicked((p) => p.filter((_, j) => j !== k))}
            aria-label={`Remove ${bank[bi]}`}
          >
            {bank[bi]}
          </button>
        ))}
      </div>
      <div className="talk-tiles-bank" aria-label="Tiles">
        {bank.map((t, i) => {
          const used = picked.includes(i);
          return (
            <button
              key={i}
              type="button"
              className={`talk-tile${used ? ' is-used' : ''}`}
              lang={course.speechLang}
              disabled={used}
              onClick={() => setPicked((p) => [...p, i])}
            >
              {t}
            </button>
          );
        })}
      </div>
      <button type="button" className="btn btn-primary btn-block" onClick={submitTiles} disabled={!picked.length}>
        Send
      </button>
    </div>
  );
}

// ─── Quit confirmation ───────────────────────────────────────────────────────

function QuitDialog({ onStay, onQuit }: { onStay: () => void; onQuit: () => void }) {
  const stayRef = useRef<HTMLButtonElement>(null);
  const quitRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    stayRef.current?.focus();
    return () => previous?.focus?.();
  }, []);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onStay();
      return;
    }
    if (e.key === 'Tab') {
      // Two buttons: keep focus inside the dialog.
      e.preventDefault();
      (document.activeElement === stayRef.current ? quitRef : stayRef).current?.focus();
    }
  }

  return (
    <div className="overlay" onKeyDown={onKeyDown}>
      <div className="modal talk-quit" role="dialog" aria-modal="true" aria-labelledby="talk-quit-title" aria-describedby="talk-quit-desc">
        <span className="talk-quit-emoji" aria-hidden="true">
          🥺
        </span>
        <h2 id="talk-quit-title">Leave the conversation?</h2>
        <p id="talk-quit-desc" className="muted">
          Your progress in this chat will be lost.
        </p>
        <div className="stack talk-quit-actions">
          <button ref={stayRef} type="button" className="btn btn-primary btn-block" onClick={onStay}>
            Keep talking
          </button>
          <button ref={quitRef} type="button" className="btn btn-ghost btn-block talk-quit-leave" onClick={onQuit}>
            Quit
          </button>
        </div>
      </div>
    </div>
  );
}
