import './ComboBadge.css';

/** "5 in a row" streak badge, shown from 3 consecutive correct answers. */
export default function ComboBadge({ count }: { count: number }) {
  if (count < 3) return null;
  return (
    <div className="combo" key={count} role="status" aria-live="polite">
      <span className="combo-flame" aria-hidden="true">
        🔥
      </span>
      <span>
        <strong>{count}</strong> in a row!
      </span>
    </div>
  );
}
