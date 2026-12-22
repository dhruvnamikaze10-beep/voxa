import { useRef, useState, type ChangeEvent } from 'react';
import { useAppState, useDispatch } from '../store/AppStore';
import { migrate, type AppState } from '../store/state';

const MAX_BACKUP_BYTES = 2_000_000;

/** Progress lives only on this device: let the learner save it to a file and restore it later. */
export default function BackupSection() {
  const state = useAppState();
  const dispatch = useDispatch();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  const backupText = () => {
    // Never put the API key in a file that might get shared or synced.
    const copy: AppState = { ...state, settings: { ...state.settings, aiApiKey: '' } };
    return JSON.stringify({ app: 'voxa', exportedAt: new Date().toISOString(), state: copy });
  };

  const save = async () => {
    const name = `voxa-backup-${new Date().toISOString().slice(0, 10)}.json`;
    const file = new File([backupText()], name, { type: 'application/json' });
    try {
      // Phones: hand the file to the share sheet (Drive, email, Files…).
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Voxa backup' });
        setStatus({ tone: 'ok', text: 'Backup shared.' });
        return;
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setStatus({ tone: 'ok', text: `Saved ${name} to your downloads.` });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(backupText());
      setStatus({ tone: 'ok', text: 'Backup copied. Paste it somewhere safe, like a note or an email to yourself.' });
    } catch {
      setStatus({ tone: 'error', text: "Couldn't copy to the clipboard on this device. Use Save backup file instead." });
    }
  };

  const restoreFrom = (text: string) => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      setStatus({ tone: 'error', text: "That isn't a Voxa backup (the file couldn't be read)." });
      return;
    }
    const wrapped = parsed as { app?: string; state?: unknown };
    const candidate = wrapped?.app === 'voxa' ? wrapped.state : parsed;
    const restored = migrate(candidate);
    if (!restored.onboarded || Object.keys(restored.courses).length === 0) {
      setStatus({ tone: 'error', text: "That file doesn't contain any Voxa progress." });
      return;
    }
    const courses = Object.keys(restored.courses).length;
    if (!window.confirm(`Replace your current progress with this backup (${courses} course${courses === 1 ? '' : 's'})?`)) return;
    // Keep this device's API key: backups never contain one.
    dispatch({
      type: 'hydrate',
      state: { ...restored, settings: { ...restored.settings, aiApiKey: state.settings.aiApiKey } },
    });
    setStatus({ tone: 'ok', text: 'Progress restored.' });
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      setStatus({ tone: 'error', text: 'That file is too big to be a Voxa backup.' });
      return;
    }
    restoreFrom(await file.text());
  };

  const paste = async () => {
    let text = '';
    try {
      text = await navigator.clipboard.readText();
    } catch {
      text = window.prompt('Paste your Voxa backup here:') ?? '';
    }
    if (text.trim()) restoreFrom(text.trim());
  };

  return (
    <section className="card settings-section" aria-labelledby="settings-backup">
      <h2 id="settings-backup" className="settings-h2">
        Backup &amp; restore
      </h2>
      <p className="settings-hint">
        Your progress is stored only on this device. Save a backup to move it to another phone or computer, or to
        keep it safe. Your API key is never included.
      </p>
      <div className="settings-backup-row">
        <button type="button" className="btn btn-sm" onClick={() => void save()}>
          Save backup file
        </button>
        <button type="button" className="btn btn-sm" onClick={() => void copy()}>
          Copy backup
        </button>
      </div>
      <div className="settings-backup-row">
        <button type="button" className="btn btn-sm" onClick={() => fileRef.current?.click()}>
          Restore from file
        </button>
        <button type="button" className="btn btn-sm" onClick={() => void paste()}>
          Restore from clipboard
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => void onFile(e)} />
      </div>
      {status && (
        <p className={`settings-hint settings-backup-status is-${status.tone}`} role="status">
          {status.text}
        </p>
      )}
    </section>
  );
}
