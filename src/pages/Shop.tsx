import { useEffect, useState } from 'react';
import { useNow } from '../hooks/useNow';
import { playSfx } from '../lib/sfx';
import { useAppState, useDispatch } from '../store/AppStore';
import { heartsNow } from '../store/selectors';
import { MAX_FREEZES, MAX_HEARTS, PRICES } from '../store/state';
import './Shop.css';

export default function Shop() {
  const state = useAppState();
  const dispatch = useDispatch();
  const now = useNow(10_000);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const hearts = heartsNow(state, now);
  const unlimited = state.settings.unlimitedHearts;
  const freezes = state.streak.freezes;

  const heartsFull = unlimited || hearts >= MAX_HEARTS;
  const canRefill = !heartsFull && state.gems >= PRICES.refillHearts;
  const freezesFull = freezes >= MAX_FREEZES;
  const canFreeze = !freezesFull && state.gems >= PRICES.streakFreeze;

  const buy = (item: 'refill-hearts' | 'streak-freeze') => {
    dispatch({ type: 'buy', item });
    playSfx('heart');
    setToast(item === 'refill-hearts' ? 'Hearts refilled!' : 'Streak freeze equipped!');
  };

  const refillNote = unlimited
    ? 'Unlimited hearts is on'
    : hearts >= MAX_HEARTS
      ? 'Your hearts are full'
      : state.gems < PRICES.refillHearts
        ? `You need ${PRICES.refillHearts - state.gems} more gems`
        : null;
  const freezeNote = freezesFull
    ? 'You have the maximum'
    : state.gems < PRICES.streakFreeze
      ? `You need ${PRICES.streakFreeze - state.gems} more gems`
      : null;

  return (
    <div className="shop stack">
      <header className="shop-head">
        <h1 className="shop-title">Shop</h1>
        <div className="shop-balance" aria-label={`Balance: ${state.gems} gems`}>
          <span aria-hidden="true">💎</span>
          <span className="shop-balance-num">{state.gems}</span>
        </div>
      </header>
      <p className="muted shop-earn">Earn gems by finishing lessons (+10, +5 more when perfect) and practice (+5).</p>

      <div className="shop-toast" role="status" aria-live="polite">
        {toast && (
          <p className="shop-toast-msg">
            <span aria-hidden="true">✅</span> {toast}
          </p>
        )}
      </div>

      <ul className="shop-items">
        <li className="card shop-item">
          <span className="shop-item-art shop-item-art--heart" aria-hidden="true">
            ❤️
          </span>
          <div className="shop-item-body">
            <h2 className="shop-item-title">Refill hearts</h2>
            <p className="shop-item-desc">Get all {MAX_HEARTS} hearts back so you can keep learning.</p>
            <p className="shop-item-status">
              {unlimited ? 'Hearts: unlimited' : `Hearts: ${hearts}/${MAX_HEARTS}`}
            </p>
          </div>
          <div className="shop-item-buy">
            <button type="button" className="btn btn-primary" disabled={!canRefill} onClick={() => buy('refill-hearts')}>
              <span aria-hidden="true">💎</span> {PRICES.refillHearts}
              <span className="sr-only"> gems: buy heart refill</span>
            </button>
            {refillNote && <p className="shop-item-note">{refillNote}</p>}
          </div>
        </li>

        <li className="card shop-item">
          <span className="shop-item-art shop-item-art--freeze" aria-hidden="true">
            🧊
          </span>
          <div className="shop-item-body">
            <h2 className="shop-item-title">Streak freeze</h2>
            <p className="shop-item-desc">Keeps your streak alive for one missed day. Used automatically.</p>
            <p className="shop-item-status">
              Owned: {freezes}/{MAX_FREEZES}
            </p>
          </div>
          <div className="shop-item-buy">
            <button type="button" className="btn btn-primary" disabled={!canFreeze} onClick={() => buy('streak-freeze')}>
              <span aria-hidden="true">💎</span> {PRICES.streakFreeze}
              <span className="sr-only"> gems: buy streak freeze</span>
            </button>
            {freezeNote && <p className="shop-item-note">{freezeNote}</p>}
          </div>
        </li>
      </ul>
    </div>
  );
}
