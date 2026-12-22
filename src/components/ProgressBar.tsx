import './ProgressBar.css';

interface ProgressBarProps {
  /** 0–1 */
  value: number;
  /** Fill colour (any CSS colour, e.g. `var(--accent)`). Defaults to the "correct" green. */
  color?: string;
}

export default function ProgressBar({ value, color }: ProgressBarProps) {
  const pct = Math.round(Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0)) * 100);
  return (
    <div className="progressbar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <span className="progressbar-fill" style={{ width: `${pct}%`, ...(color ? { background: color } : null) }} />
    </div>
  );
}
