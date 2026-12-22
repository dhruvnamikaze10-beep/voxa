import { useStorageProblem, type StorageProblem } from '../store/AppStore';
import './StorageNotice.css';

const MESSAGES: Record<StorageProblem, string> = {
  restored: 'Your saved progress was damaged, so Voxa restored an earlier copy. Your most recent session may be missing.',
  unreadable:
    "Voxa couldn't read your saved progress. The damaged save was kept on this device. If you have a backup file, set up again and restore it in Settings.",
  'not-saving': "New progress isn't being saved: this device's storage is full or blocked. Save a backup file in Settings.",
};

/** Tells the learner when their progress couldn't be read or stored. */
export default function StorageNotice() {
  const { problem, dismiss } = useStorageProblem();
  if (!problem) return null;
  return (
    <div className="storage-notice" role="alert">
      <p>{MESSAGES[problem]}</p>
      <button type="button" className="btn btn-sm" onClick={dismiss}>
        OK
      </button>
    </div>
  );
}
