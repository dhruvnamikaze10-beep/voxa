import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getCourse } from '../data/courses';
import { getExtras } from '../data/extras';
import type { LanguageCode } from '../types';
import OpenersPanel from '../components/chat/OpenersPanel';
import { LearnerBubble, PersonaBubble, SuggestionChips, TypingIndicator } from '../components/chat/ChatBubbles';
import { MicIcon, SendIcon, StopIcon } from '../components/chat/ChatIcons';
import { OPENERS, PERSONAS, SCENARIOS, type Scenario } from '../data/personas';
import { useVoice } from '../hooks/useVoice';
import { AiError, isAiReply, levelFromProgress, nextReply, type AiReply, type ChatTurn } from '../lib/ai';
import { canTypeTarget, isSpaceless } from '../lib/course';
import { LISTEN_ERROR_MESSAGES, isRecognitionSupported, listen, stopSpeaking, type ListenHandle } from '../lib/speech';
import { useActiveCourse, useAppState, useDispatch, type ActiveCourse } from '../store/AppStore';
import { sessionXp } from '../store/state';
import './Chat.css';

/** Most turns sent to the model per request. */
const MAX_HISTORY = 30;
/** Learner messages needed for the conversation XP reward. */
const REWARD_AFTER = 5;
/** Cap for the time credited for one conversation (a chat may be resumed days later). */
const MAX_CREDITED_SECONDS = 30 * 60;

interface StoredTurn extends ChatTurn {
  /** Learner turn that came from the microphone. */
  viaMic?: boolean;
  /** Persona turn written by a fallback model instead of the one chosen in Settings. */
  servedBy?: string;
}

/** Errors that would repeat if the request were re-sent automatically. */
type StickyFailure = { kind: 'auth' | 'rate-limit'; message: string };

/** Persisted per course in localStorage (`voxa:chat:<code>`). */
interface Conversation {
  scenarioId: string;
  turns: StoredTurn[];
  startedAt: number;
  /** The XP reward for this conversation was already given. */
  rewarded: boolean;
  /** The last request failed in a way that retrying on open would repeat; wait for Retry. */
  failure?: StickyFailure;
}

const storageKey = (code: string) => `voxa:chat:${code}`;

function freshConversation(scenarioId: string): Conversation {
  return { scenarioId, turns: [], startedAt: Date.now(), rewarded: false };
}

/** A unit's mission as an open role-play with the AI partner (id "mission:<unitId>"). */
function missionScenario(code: LanguageCode, id: string): Scenario | null {
  if (!id.startsWith('mission:')) return null;
  const unitId = id.slice('mission:'.length);
  const unit = getCourse(code).units.find((u) => u.id === unitId);
  const mission = getExtras(code).missions[unitId];
  if (!unit || !mission) return null;
  return {
    id,
    title: `Mission: ${unit.dialogue.title}`,
    emoji: '🎯',
    brief:
      `Role-play this situation and play the other person in it: ${unit.dialogue.scene} ` +
      `The learner's goal: ${mission.canDo} During the conversation, give the learner a natural chance to do each of these, ` +
      `one at a time: ${mission.intents.join('; ')}. Let the learner do them; don't do them for the learner. ` +
      `When the learner has done all of them, wrap the scene up warmly.`,
  };
}

function loadConversation(code: LanguageCode): Conversation {
  try {
    const raw = localStorage.getItem(storageKey(code));
    if (raw) {
      const data = JSON.parse(raw) as Partial<Conversation>;
      const stored = typeof data.scenarioId === 'string' ? data.scenarioId : '';
      const scenarioId = SCENARIOS.some((s) => s.id === stored) || missionScenario(code, stored) ? stored : SCENARIOS[0].id;
      // Persona turns are model output saved by possibly another app version: check their shape,
      // because the screen and the next request both rely on it.
      const turns: StoredTurn[] = [];
      for (const t of Array.isArray(data.turns) ? (data.turns as unknown[]) : []) {
        if (!t || typeof t !== 'object') continue;
        const { role, text, viaMic, data: reply, servedBy } = t as Record<string, unknown>;
        if (typeof text !== 'string') continue;
        if (role === 'user') turns.push(viaMic === true ? { role, text, viaMic: true } : { role, text });
        else if (role === 'assistant' && isAiReply(reply)) {
          turns.push(typeof servedBy === 'string' && servedBy ? { role, text, data: reply, servedBy } : { role, text, data: reply });
        }
      }
      const f = data.failure;
      const failure =
        f && (f.kind === 'auth' || f.kind === 'rate-limit') && typeof f.message === 'string' ? { kind: f.kind, message: f.message } : undefined;
      return {
        scenarioId,
        turns,
        startedAt: typeof data.startedAt === 'number' ? data.startedAt : Date.now(),
        rewarded: data.rewarded === true,
        ...(failure ? { failure } : {}),
      };
    }
  } catch {
    /* corrupted or unavailable storage: start fresh */
  }
  return freshConversation(SCENARIOS[0].id);
}

function saveConversation(code: string, conv: Conversation): void {
  try {
    localStorage.setItem(storageKey(code), JSON.stringify(conv));
  } catch {
    /* storage full / private mode: the chat still works for this visit */
  }
}

const scenarioFor = (id: string, code: LanguageCode): Scenario =>
  SCENARIOS.find((s) => s.id === id) ?? missionScenario(code, id) ?? SCENARIOS[0];

/** Last MAX_HISTORY turns; when trimming, start on a persona turn so roles keep alternating. */
function trimHistory(turns: StoredTurn[]): { history: ChatTurn[]; trimmed: boolean } {
  const trimmed = turns.length > MAX_HISTORY;
  let recent = turns.slice(-MAX_HISTORY);
  if (trimmed && recent[0]?.role === 'user') recent = recent.slice(1);
  return { history: recent.map(({ role, text, data }) => (data ? { role, text, data } : { role, text })), trimmed };
}

export default function Chat() {
  const active = useActiveCourse();
  if (!active) {
    return (
      <div className="chat card">
        <p>
          Pick a course first. <Link to="/welcome">Get started</Link>
        </p>
      </div>
    );
  }
  // A new course means a new partner: remount so state, requests and the mic reset.
  return <ChatScreen key={active.code} active={active} />;
}

function ChatScreen({ active }: { active: ActiveCourse }) {
  const { code, course, progress } = active;
  const { settings } = useAppState();
  const dispatch = useDispatch();
  const { say } = useVoice();

  const persona = PERSONAS[code];
  const openers = OPENERS[code];
  const hasKey = settings.aiApiKey.trim() !== '';
  const micSupported = isRecognitionSupported();
  const spaceless = isSpaceless(course);
  const typeable = canTypeTarget(course);
  // Alphabet lessons don't make the conversation partner speak at a higher level.
  const level = levelFromProgress(Object.keys(progress.completed).filter((id) => !/-abc-\d+$/.test(id)).length);

  const [params, setParams] = useSearchParams();
  const missionParam = params.get('mission');
  const missionId = missionParam && missionScenario(code, `mission:${missionParam}`) ? `mission:${missionParam}` : null;
  const [conv, setConv] = useState<Conversation>(() => {
    const stored = loadConversation(code);
    // Opened from a unit's "Free chat with AI" button: start that mission, unless that would
    // throw away a conversation the learner has started (then they are asked first, below).
    if (missionId && stored.scenarioId !== missionId && !stored.turns.some((t) => t.role === 'user')) return freshConversation(missionId);
    return stored;
  });
  // A mission link that would replace a conversation in progress waits for the learner's answer.
  const missionAsk = missionId && conv.scenarioId !== missionId && conv.turns.some((t) => t.role === 'user') ? missionId : null;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [handsFree, setHandsFreeState] = useState(false);
  const [shownTranslations, setShownTranslations] = useState<ReadonlySet<number>>(() => new Set());
  const [openersOpen, setOpenersOpen] = useState(() => !conv.turns.some((t) => t.role === 'user'));
  const [toast, setToast] = useState<string | null>(null);

  // Refs hold the latest values for async flows (replies, mic results) that outlive a render.
  const convRef = useRef(conv);
  const abortRef = useRef<AbortController | null>(null);
  const listenRef = useRef<ListenHandle | null>(null);
  const manualStopRef = useRef(false);
  const handsFreeRef = useRef(false);
  const mountedRef = useRef(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const scenario = scenarioFor(conv.scenarioId, code);
  const userCount = conv.turns.filter((t) => t.role === 'user').length;
  const lastTurn = conv.turns.at(-1);

  const updateConv = (next: Conversation) => {
    convRef.current = next;
    setConv(next);
  };

  const setHandsFree = (on: boolean) => {
    handsFreeRef.current = on;
    setHandsFreeState(on);
  };

  const showToast = (message: string) => {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  };

  // ─── Talking to the model ──────────────────────────────────────────────────

  const afterReply = async (data: AiReply) => {
    if (settings.autoPlayAudio || handsFreeRef.current) await say(data.reply);
    // Hands-free: once the partner has finished speaking, listen again like a phone call.
    if (mountedRef.current && handsFreeRef.current && !abortRef.current && !listenRef.current) void startListening();
  };

  const request = async (history: StoredTurn[], scen: Scenario) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setPending(true);
    setError(null);
    let data: AiReply;
    let servedBy: string | undefined;
    try {
      const result = await nextReply({
        apiKey: settings.aiApiKey,
        model: settings.aiModel,
        course,
        persona,
        scenario: scen,
        level,
        ...trimHistory(history),
        signal: ctrl.signal,
      });
      data = result.data;
      if (result.model && !result.model.startsWith(settings.aiModel)) servedBy = result.model;
    } catch (err) {
      if (ctrl.signal.aborted) return; // superseded, reset or unmounted
      abortRef.current = null;
      setPending(false);
      const message = err instanceof AiError ? err.message : 'Something went wrong talking to the AI. Please try again.';
      setError(message);
      setHandsFree(false);
      // Remember failures that an automatic re-send on the next visit would only repeat.
      const kind = err instanceof AiError ? err.kind : 'unknown';
      const { failure: _old, ...rest } = convRef.current;
      updateConv(kind === 'auth' || kind === 'rate-limit' ? { ...rest, failure: { kind, message } } : rest);
      return;
    }
    if (ctrl.signal.aborted) return;
    abortRef.current = null;
    const { failure: _cleared, ...rest } = convRef.current;
    const turn: StoredTurn = servedBy ? { role: 'assistant', text: data.reply, data, servedBy } : { role: 'assistant', text: data.reply, data };
    updateConv({ ...rest, turns: [...history, turn] });
    setPending(false);
    await afterReply(data);
  };

  const send = (raw: string, viaMic = false) => {
    const text = raw.trim();
    if (!text || !hasKey || abortRef.current) return;
    stopSpeaking();
    const c = convRef.current;
    const turn: StoredTurn = viaMic ? { role: 'user', text, viaMic: true } : { role: 'user', text };
    const turns = [...c.turns, turn];
    const sent = turns.filter((t) => t.role === 'user').length;

    let rewarded = c.rewarded;
    if (!rewarded && sent >= REWARD_AFTER) {
      rewarded = true;
      const mistakes = c.turns.filter((t) => t.data?.correction.hasMistake).length;
      const seconds = Math.min(MAX_CREDITED_SECONDS, Math.max(1, Math.round((Date.now() - c.startedAt) / 1000)));
      dispatch({ type: 'finish-session', mode: 'talk', accuracy: 1, mistakes, seconds });
      showToast(`+${sessionXp('talk', mistakes)} XP · Great conversation!`);
    }
    if (viaMic) dispatch({ type: 'spoke' });

    updateConv({ ...c, turns, rewarded });
    setInput('');
    setMicError(null);
    if (sent === 1) setOpenersOpen(false);
    void request(turns, scenarioFor(c.scenarioId, code));
  };

  const retry = () => {
    const c = convRef.current;
    void request(c.turns, scenarioFor(c.scenarioId, code));
  };

  const startNew = (scenarioId: string) => {
    abortRef.current?.abort();
    abortRef.current = null;
    listenRef.current?.abort();
    listenRef.current = null;
    stopSpeaking();
    setHandsFree(false);
    setListening(false);
    setPending(false);
    setError(null);
    setInput('');
    setMicError(null);
    setShownTranslations(new Set());
    setOpenersOpen(true);
    updateConv(freshConversation(scenarioId));
    if (hasKey) void request([], scenarioFor(scenarioId, code));
  };

  const confirmReset = (question: string) => userCount === 0 || window.confirm(question);

  const chooseScenario = (s: Scenario) => {
    if (s.id === conv.scenarioId) return;
    if (!confirmReset(`Switch to “${s.title}”? Your current chat with ${persona.name} will be cleared.`)) return;
    startNew(s.id);
  };

  const answerMission = (start: boolean) => {
    const next = new URLSearchParams(params);
    next.delete('mission');
    setParams(next, { replace: true });
    if (start && missionAsk) startNew(missionAsk);
  };

  const newConversation = () => {
    if (!confirmReset(`Start a new conversation? Your current chat with ${persona.name} will be cleared.`)) return;
    startNew(conv.scenarioId);
  };

  // ─── Microphone ────────────────────────────────────────────────────────────

  const startListening = async () => {
    if (!micSupported || listenRef.current) return;
    manualStopRef.current = false;
    setMicError(null);
    setListening(true);
    setInput('');
    const handle = listen(course.speechLang, { onInterim: (text) => setInput(text), maxMs: 10000 });
    listenRef.current = handle;
    const outcome = await handle.result;
    if (listenRef.current !== handle) return; // reset or unmounted meanwhile
    listenRef.current = null;
    setListening(false);
    const text = outcome.transcripts[0]?.trim() ?? '';
    if (outcome.error || !text) {
      if (outcome.error !== 'aborted' && !manualStopRef.current) {
        setMicError(LISTEN_ERROR_MESSAGES[outcome.error ?? 'no-speech']);
      }
      setHandsFree(false);
      return;
    }
    send(text, true);
  };

  const onMicClick = () => {
    if (listenRef.current) {
      // Tap to stop: send what was heard so far and leave hands-free mode.
      manualStopRef.current = true;
      setHandsFree(false);
      listenRef.current.stop();
      return;
    }
    void startListening();
  };

  const toggleHandsFree = () => {
    if (handsFreeRef.current) {
      setHandsFree(false);
      if (listenRef.current) {
        manualStopRef.current = true;
        listenRef.current.abort();
      }
      stopSpeaking();
      return;
    }
    setHandsFree(true);
    const last = convRef.current.turns.at(-1);
    if (!abortRef.current && !listenRef.current && last?.role === 'assistant') void startListening();
  };

  // ─── Effects ───────────────────────────────────────────────────────────────

  // Mount/unmount: cancel the in-flight request, the mic and the toast timer.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      handsFreeRef.current = false;
      abortRef.current?.abort();
      abortRef.current = null;
      listenRef.current?.abort();
      listenRef.current = null;
      clearTimeout(toastTimer.current);
    };
  }, []);

  // Persist the conversation for this course.
  useEffect(() => {
    saveConversation(code, conv);
  }, [code, conv]);

  // Latest request function for the mount-only bootstrap below.
  const boot = useRef({ request, hasKey });
  useEffect(() => {
    boot.current = { request, hasKey };
  });

  // On open: get the partner's opening line, or finish a reply that was interrupted by a reload.
  useEffect(() => {
    const { request: run, hasKey: keyed } = boot.current;
    if (!keyed) return;
    const c = convRef.current;
    const last = c.turns.at(-1);
    if (last && last.role !== 'user') return;
    // A rejected key or a rate limit would fail again: show it and let the learner press Retry.
    if (c.failure) {
      setError(`Your last message wasn't answered. ${c.failure.message}`);
      return;
    }
    void run(c.turns, scenarioFor(c.scenarioId, code));
  }, []);

  // Keep the newest message in view.
  const turnCount = conv.turns.length;
  useEffect(() => {
    if (turnCount === 0 && !pending && !error) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    endRef.current?.scrollIntoView({ block: 'end', behavior: reduce ? 'auto' : 'smooth' });
  }, [turnCount, pending, error]);

  // ─── Render ────────────────────────────────────────────────────────────────

  const toggleTranslation = (index: number) =>
    setShownTranslations((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (listening) return;
    send(input);
  };

  const onInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // Enter that confirms an IME composition (Korean/Japanese keyboards) must not send.
    if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault();
  };

  const pickSuggestion = (text: string) => {
    setInput(text);
    inputRef.current?.focus();
  };

  const showSuggestions = hasKey && !pending && lastTurn?.role === 'assistant' && !!lastTurn.data?.suggestions.length;
  const micTitle = micSupported ? undefined : LISTEN_ERROR_MESSAGES.unsupported;

  return (
    <div className="chat">
      {/* ── Partner card ── */}
      <section className="chat-header card" aria-labelledby="chat-persona-name">
        <div className="chat-persona">
          <span className="chat-persona-avatar" aria-hidden="true">
            {persona.avatar}
            <span className="chat-persona-dot" />
          </span>
          <div className="chat-persona-info">
            <h1 id="chat-persona-name" className="chat-persona-name">
              {persona.name} · {persona.age} · {persona.city}
            </h1>
            <p className="chat-persona-status">
              <span className="chat-online-dot" aria-hidden="true" />
              Online · native {course.name} speaker
            </p>
            <p className="chat-persona-bio">{persona.bio}</p>
          </div>
        </div>

        {hasKey && (
          <>
            <div className="chat-scenarios" role="group" aria-label="Conversation topic">
              {scenario.id.startsWith('mission:') && (
                <button type="button" className="chat-scenario is-active" aria-pressed="true">
                  <span aria-hidden="true">{scenario.emoji}</span> {scenario.title}
                </button>
              )}
              {SCENARIOS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`chat-scenario${s.id === conv.scenarioId ? ' is-active' : ''}`}
                  aria-pressed={s.id === conv.scenarioId}
                  onClick={() => chooseScenario(s)}
                >
                  <span aria-hidden="true">{s.emoji}</span> {s.title}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-sm chat-new" onClick={newConversation}>
              <span aria-hidden="true">✨</span> New conversation
            </button>
          </>
        )}
      </section>

      {hasKey && missionAsk && (
        <section className="chat-mission-ask card" role="alertdialog" aria-labelledby="chat-mission-ask-title">
          <p id="chat-mission-ask-title">
            <span aria-hidden="true">🎯</span> Start “{scenarioFor(missionAsk, code).title}”? Your current chat with {persona.name} will be
            cleared.
          </p>
          <div className="chat-mission-ask-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => answerMission(true)}>
              Start the mission
            </button>
            <button type="button" className="btn btn-sm" onClick={() => answerMission(false)}>
              Keep this chat
            </button>
          </div>
        </section>
      )}

      {/* ── Openers (work offline) ── */}
      <OpenersPanel
        openers={openers}
        lang={course.speechLang}
        spaceless={spaceless}
        showRomanization={settings.showRomanization}
        micSupported={micSupported}
        open={hasKey ? openersOpen : true}
        onToggle={() => setOpenersOpen((o) => !o)}
        personaName={persona.name}
        onSend={hasKey ? (text) => send(text) : undefined}
        sendDisabled={pending || listening}
        onPassed={() => dispatch({ type: 'spoke' })}
      />

      {!hasKey && (
        <section className="chat-nokey card" aria-labelledby="chat-nokey-title">
          <span className="chat-nokey-emoji" aria-hidden="true">
            🔑
          </span>
          <h2 id="chat-nokey-title">Chat freely with {persona.name}</h2>
          <p>
            Free conversation uses Claude AI. Add your Anthropic API key in Settings and {persona.name} will chat with you,
            correct you gently and suggest what to say next.
          </p>
          <Link to="/settings" className="btn btn-primary btn-block">
            Add API key in Settings
          </Link>
          <p className="chat-nokey-note">
            No key? Scripted voice conversations live in the <Link to="/learn">Learn path</Link> (the 🎙️ Talk node in each
            unit) and work without one. The openers above work offline too.
          </p>
        </section>
      )}

      {hasKey && (
        <>
          {/* ── Conversation ── */}
          <section className="chat-thread" aria-label={`Conversation with ${persona.name}`}>
            <p className="chat-scene">
              <span aria-hidden="true">{scenario.emoji}</span> {scenario.title}
            </p>
            <div className="chat-log" role="log" aria-live="polite" aria-relevant="additions">
              {conv.turns.map((turn, index) =>
                turn.role === 'assistant' ? (
                  <PersonaBubble
                    key={index}
                    avatar={persona.avatar}
                    name={persona.name}
                    text={turn.text}
                    data={turn.data}
                    lang={course.speechLang}
                    showRomanization={settings.showRomanization}
                    servedBy={turn.servedBy}
                    translationShown={shownTranslations.has(index)}
                    onToggleTranslation={() => toggleTranslation(index)}
                  />
                ) : (
                  <LearnerBubble
                    key={index}
                    text={turn.text}
                    viaMic={turn.viaMic}
                    correction={conv.turns[index + 1]?.data?.correction}
                    lang={course.speechLang}
                  />
                ),
              )}
              {pending && <TypingIndicator avatar={persona.avatar} name={persona.name} />}
            </div>

            {error && (
              <div className="chat-error" role="alert">
                <p>{error}</p>
                <button type="button" className="btn btn-sm" onClick={retry}>
                  Retry
                </button>
              </div>
            )}

            {showSuggestions && lastTurn.data && (
              <SuggestionChips
                key={turnCount}
                suggestions={lastTurn.data.suggestions}
                lang={course.speechLang}
                spaceless={spaceless}
                showRomanization={settings.showRomanization}
                micSupported={micSupported}
                disabled={pending || listening}
                onPick={pickSuggestion}
                onSpoken={(text) => send(text, true)}
              />
            )}
          </section>

          {/* ── Input bar ── */}
          <form className="chat-inputbar" onSubmit={onSubmit} aria-label={`Message ${persona.name}`}>
            {!typeable && <p className="chat-ime-hint">Tip: tap a suggestion or use the mic. You can also type in English.</p>}
            {micError && (
              <p className="chat-mic-error" role="alert">
                {micError}
              </p>
            )}
            <div className="chat-inputbar-row">
              <span title={micTitle} className="chat-mic-wrap">
                <button
                  type="button"
                  className={`chat-mic${listening ? ' is-listening' : ''}`}
                  onClick={onMicClick}
                  disabled={!micSupported || pending}
                  aria-label={listening ? 'Stop listening and send' : `Talk to ${persona.name}`}
                >
                  {listening ? <StopIcon /> : <MicIcon />}
                </button>
              </span>
              <input
                ref={inputRef}
                className={`chat-input${listening ? ' is-listening' : ''}`}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onInputKeyDown}
                readOnly={listening}
                placeholder={listening ? 'Listening…' : typeable ? `Reply in ${course.name}…` : `Type in ${course.name} or English…`}
                aria-label={`Message to ${persona.name}`}
                autoComplete="off"
                enterKeyHint="send"
                lang={typeable ? course.speechLang : undefined}
              />
              <button type="submit" className="chat-send" aria-label="Send message" disabled={!input.trim() || pending || listening}>
                <SendIcon />
              </button>
            </div>
            <div className="chat-inputbar-foot">
              <button
                type="button"
                role="switch"
                aria-checked={handsFree}
                className={`chat-handsfree${handsFree ? ' is-on' : ''}`}
                onClick={toggleHandsFree}
                disabled={!micSupported}
                title={micTitle}
              >
                <span className="chat-switch" aria-hidden="true" />
                Hands-free
              </button>
              <span className="chat-handsfree-hint">
                {handsFree ? `${persona.name} talks, then I listen for your reply` : 'Talk back and forth like a phone call'}
              </span>
            </div>
          </form>
        </>
      )}

      <div ref={endRef} className="chat-end" aria-hidden="true" />

      {toast && (
        <div className="chat-toast" role="status">
          <span aria-hidden="true">🎉</span> {toast}
        </div>
      )}
    </div>
  );
}
