import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import type { Course, SessionMode } from '../types';
import { useActiveCourse, useAppState, type ActiveCourse } from '../store/AppStore';
import { speakingAvailable } from '../store/selectors';
import { buildSession } from '../lib/session';
import { findNode, nodeStatus } from '../lib/course';
import LessonPlayer from '../components/lesson/LessonPlayer';
import './SessionPage.css';

const PRACTICE_MODES = ['review', 'speak', 'listen'] as const;
type PracticeMode = (typeof PRACTICE_MODES)[number];

function isPracticeMode(m: string | undefined): m is PracticeMode {
  return (PRACTICE_MODES as readonly string[]).includes(m ?? '');
}

function Notice({ emoji, title, body, to, cta }: { emoji: string; title: string; body: string; to: string; cta: string }) {
  return (
    <main className="sp-notice">
      <div className="sp-notice-card">
        <div className="sp-notice-emoji" aria-hidden="true">
          {emoji}
        </div>
        <h1>{title}</h1>
        <p className="sp-notice-body">{body}</p>
        <Link to={to} className="btn btn-primary btn-lg btn-block">
          {cta}
        </Link>
      </div>
    </main>
  );
}

/** `/lesson/:nodeId` and `/practice/:mode`: resolves the route, then plays a session. */
export default function SessionPage() {
  const { nodeId, mode } = useParams<{ nodeId?: string; mode?: string }>();
  const active = useActiveCourse();

  if (!active) return <Navigate to="/welcome" replace />;
  const { course, progress, code } = active;

  if (nodeId !== undefined) {
    const node = findNode(course, nodeId);
    if (node?.kind === 'talk') return <Navigate to={`/talk/${encodeURIComponent(node.unitId)}`} replace />;
    if (!node) {
      return (
        <Notice
          emoji="🧭"
          title="Lesson not found"
          body={`We couldn't find this lesson in your ${course.name} course.`}
          to="/learn"
          cta="Back to my path"
        />
      );
    }
    if (nodeStatus(course, progress.completed, node.id) === 'locked') {
      return (
        <Notice
          emoji="🔒"
          title="Not unlocked yet"
          body="Finish the earlier steps on your path to open this one. You're getting there!"
          to="/learn"
          cta="Back to my path"
        />
      );
    }
    const sessionMode: SessionMode = node.kind === 'review' ? 'unit-review' : 'lesson';
    return <SessionRunner key={`${code}|${node.id}`} active={active} mode={sessionMode} nodeId={node.id} />;
  }

  if (isPracticeMode(mode)) {
    return <SessionRunner key={`${code}|${mode}`} active={active} mode={mode} />;
  }

  return (
    <Notice
      emoji="🧭"
      title="Practice not found"
      body="That practice mode doesn't exist. Pick one from the practice hub."
      to="/practice"
      cta="Go to practice"
    />
  );
}

function emptyCopy(mode: SessionMode, course: Course, canSpeak: boolean): { emoji: string; title: string; body: string } {
  switch (mode) {
    case 'speak':
      return canSpeak
        ? { emoji: '🎙️', title: 'Nothing to say yet', body: `Finish a ${course.name} lesson to unlock pronunciation drills.` }
        : {
            emoji: '🎙️',
            title: 'Speaking is unavailable',
            body: 'Speaking practice needs speech recognition (Chrome, Edge or Safari) and speaking turned on in Settings. If you paused speaking, it comes back in a few minutes.',
          };
    case 'listen':
      return { emoji: '🎧', title: 'Nothing to listen to yet', body: 'Finish your first lesson to unlock listening practice.' };
    case 'review':
      return { emoji: '🧠', title: 'Nothing to review yet', body: 'Finish your first lesson and your words will show up here for review.' };
    default:
      return { emoji: '🧭', title: "This lesson isn't ready", body: "We couldn't build this lesson. Try another one from your path." };
  }
}

/** Builds the session exactly once per mount so re-renders never reshuffle it. */
function SessionRunner({ active, mode, nodeId }: { active: ActiveCourse; mode: SessionMode; nodeId?: string }) {
  const state = useAppState();
  const canSpeak = speakingAvailable(state);
  const [session] = useState(() =>
    buildSession(
      mode,
      active.course,
      { srs: active.progress.srs, completed: active.progress.completed, speakingAllowed: canSpeak },
      nodeId,
    ),
  );

  if (!session || session.exercises.length === 0) {
    const lessonLike = mode === 'lesson' || mode === 'unit-review';
    return (
      <Notice
        {...emptyCopy(mode, active.course, canSpeak)}
        to={lessonLike ? '/learn' : '/practice'}
        cta={lessonLike ? 'Back to my path' : 'Back to practice'}
      />
    );
  }

  return <LessonPlayer session={session} course={active.course} />;
}
