import type { CourseProgress } from '../store/state';
import { MIN_CHECKS, memorySummary, pct } from '../lib/memory';
import './MemoryCard.css';

/** What the learner actually remembers: long-term items, delayed recall, and how much they produce. */
export default function MemoryCard({ progress, now }: { progress: CourseProgress; now: number }) {
  const m = memorySummary(progress, now);
  const checks = m.recall7.n;
  return (
    <section className="card memory-card" aria-labelledby="memory-title">
      <h2 id="memory-title" className="memory-title">
        <span aria-hidden="true">🧠</span> Is it sticking?
      </h2>
      <dl className="memory-stats">
        <div className="memory-stat">
          <dt>Long-term memory</dt>
          <dd>
            <strong>{m.longTerm}</strong>
            <span className="memory-sub"> of {m.learned} items</span>
          </dd>
          <p className="memory-help">Remembered for 3+ weeks.</p>
        </div>
        <div className="memory-stat">
          <dt>Recalled a week later</dt>
          <dd>
            {checks >= MIN_CHECKS ? (
              <>
                <strong>{pct(m.recall7.ok / checks)}</strong>
                <span className="memory-sub"> of {checks} checks</span>
              </>
            ) : (
              <strong className="memory-pending">Soon</strong>
            )}
          </dd>
          <p className="memory-help">
            {checks >= MIN_CHECKS
              ? 'Answers given 7+ days after you last saw the item.'
              : `Shows after ${MIN_CHECKS} reviews of items you met a week ago (${checks} so far).`}
          </p>
        </div>
        <div className="memory-stat">
          <dt>Produced, not picked</dt>
          <dd>
            <strong>{m.answers ? pct(m.producedShare) : '—'}</strong>
          </dd>
          <p className="memory-help">Answers you typed, built or said yourself. Aim for over half.</p>
        </div>
      </dl>
      {m.learned > 0 && (
        <div className="memory-now">
          <span>Could recall right now</span>
          <div className="meter" role="meter" aria-label="Average recall right now" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(m.recallNow * 100)}>
            <span style={{ width: `${Math.max(4, m.recallNow * 100)}%` }} />
          </div>
          <strong>{pct(m.recallNow)}</strong>
        </div>
      )}
    </section>
  );
}
