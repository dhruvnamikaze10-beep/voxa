import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { useNow } from '../hooks/useNow';
import { addDays, parseDayKey, weekId } from '../lib/date';
import { useAppState } from '../store/AppStore';
import { DEMOTION_ZONE, leagueStandings, PROMOTION_ZONE } from '../store/selectors';
import './Leaderboard.css';

function endsIn(now: number): string {
  const end = parseDayKey(addDays(weekId(now), 7)).getTime();
  const mins = Math.max(0, Math.floor((end - now) / 60_000));
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  return d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function Leaderboard() {
  const state = useAppState();
  const now = useNow(30_000);
  const rows = leagueStandings(state, now);
  const youIndex = rows.findIndex((r) => r.isYou);
  const you = rows[youIndex];
  const demoteFrom = rows.length - DEMOTION_ZONE;

  let summary: string;
  if (youIndex < PROMOTION_ZONE) summary = "You're in the promotion zone. Keep it up!";
  else {
    const target = rows[PROMOTION_ZONE - 1];
    const gap = target.xp - you.xp + 1;
    summary = `Earn ${gap} more XP to reach the promotion zone.`;
  }
  if (youIndex >= demoteFrom) summary = 'You are in the demotion zone. A lesson or two will get you out!';

  return (
    <div className="lb stack">
      <header className="lb-head card">
        <span className="lb-trophy" aria-hidden="true">
          🏅
        </span>
        <div className="lb-head-text">
          <h1 className="lb-title">Weekly league</h1>
          <p className="lb-ends">
            <span aria-hidden="true">⏳</span> Ends in {endsIn(now)}
          </p>
        </div>
        <div className="lb-rank" aria-label={`Your rank: ${youIndex + 1} of ${rows.length}`}>
          <span className="lb-rank-num">#{youIndex + 1}</span>
          <span className="lb-rank-label">your rank</span>
        </div>
      </header>

      <p className="lb-summary">
        {summary}{' '}
        <Link to="/learn" className="lb-summary-link">
          Go learn
        </Link>
      </p>

      <ol className="lb-list card" aria-label="League standings">
        {rows.map((r, i) => {
          const zone = i < PROMOTION_ZONE ? 'up' : i >= demoteFrom ? 'down' : 'safe';
          return (
            <Fragment key={r.id}>
              {i === demoteFrom && (
                <li className="lb-divider lb-divider--down" aria-hidden="true">
                  <span>Demotion zone</span>
                </li>
              )}
              <li className={`lb-row lb-row--${zone}` + (r.isYou ? ' is-you' : '')}>
                <span className="lb-pos">{i + 1}</span>
                <span className="lb-avatar" aria-hidden="true">
                  {r.avatar}
                </span>
                <span className="lb-name">
                  {r.name}
                  {r.isYou && <span className="chip lb-you">You</span>}
                </span>
                <span className="lb-xp">{r.xp} XP</span>
                <span className="sr-only">
                  {zone === 'up' ? ', promotion zone' : zone === 'down' ? ', demotion zone' : ''}
                </span>
              </li>
              {i === PROMOTION_ZONE - 1 && (
                <li className="lb-divider lb-divider--up" aria-hidden="true">
                  <span>Promotion zone</span>
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>

      <p className="muted lb-note">
        Rivals are simulated on this device and their XP grows through the week. Only your own XP is real.
      </p>
    </div>
  );
}
