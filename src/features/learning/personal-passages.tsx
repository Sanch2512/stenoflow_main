'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Bookmark, FileAudio, FileText, Folder, FolderPlus, Plus, Trash2, Upload } from 'lucide-react';
import { useProgress } from '@/lib/store';
import { dictations, wordCount } from '@/lib/data';
import { deleteLocalAudio, saveLocalAudio } from '@/features/practice/audio-storage';

export default function PersonalPassages() {
  const progress = useProgress();
  const [tab, setTab] = useState<'saved' | 'custom' | 'collections'>('saved');
  const [savedQuery, setSavedQuery] = useState('');
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [folder, setFolder] = useState('');
  const [folderName, setFolderName] = useState('');
  const [language, setLanguage] = useState<'English' | 'Hindi'>('English');
  const [audio, setAudio] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function importText(file?: File) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.txt') || file.size > 500_000) {
      setMessage('Choose a .txt file smaller than 500 KB.');
      return;
    }
    setText(await file.text());
    if (!title) setTitle(file.name.replace(/\.txt$/i, ''));
    setMessage('Text loaded. Review it, then save your dictation.');
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!title.trim() || !text.trim()) {
      setMessage('Add a title and passage before saving.');
      return;
    }
    if (text.length > 30_000 || text.trim().split(/\s+/u).length > 3_000) {
      setMessage('Use a passage shorter than 30,000 characters and 3,000 words.');
      return;
    }
    if (audio && (!audio.type.startsWith('audio/') || audio.size > 100 * 1024 * 1024)) {
      setMessage('Choose an audio file of 100 MB or smaller.');
      return;
    }
    setBusy(true);
    const id = crypto.randomUUID();
    try {
      const audioRef = audio ? await saveLocalAudio(id, audio) : undefined;
      progress.addDictation({
        id,
        title: title.trim(),
        text: text.trim(),
        description: 'Your personal practice passage',
        language,
        wpm: 80,
        category: 'Personal',
        difficulty: 'Intermediate',
        premium: false,
        ...(folder ? { folderId: folder } : {}),
        ...(audioRef ? { audioRef } : {}),
      });
      setTitle('');
      setText('');
      setAudio(null);
      setMessage(audioRef ? 'Passage and audio saved in this browser. They are ready to practice.' : 'Passage saved in this browser and ready to practice.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save the audio.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string, audioRef?: string) {
    if (deleteId !== id) {
      setDeleteId(id);
      return;
    }
    try {
      if (audioRef) await deleteLocalAudio(audioRef);
      progress.deleteDictation(id);
      setDeleteId(null);
      setMessage('Passage deleted from this browser.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not delete this passage.');
    }
  }

  const visibleCustom = progress.state.customDictations.filter(item => !folder || item.folderId === folder);
  const savedPassages = useMemo(() => {
    const all = [...dictations, ...progress.state.customDictations];
    const query = savedQuery.trim().toLowerCase();
    return all
      .filter(item => progress.state.favorites.includes(item.id))
      .filter(item => !query || `${item.title} ${item.description} ${item.language}`.toLowerCase().includes(query));
  }, [progress.state.customDictations, progress.state.favorites, savedQuery]);

  return (
    <div className="personal-library">
      <div className="personal-library-toolbar" role="tablist" aria-label="Personal dictation library">
        <button type="button" role="tab" aria-selected={tab === 'saved'} className={tab === 'saved' ? 'is-active' : ''} onClick={() => setTab('saved')}>
          <Bookmark size={15} /> Saved
        </button>
        <button type="button" role="tab" aria-selected={tab === 'custom'} className={tab === 'custom' ? 'is-active' : ''} onClick={() => setTab('custom')}>
          <FileText size={15} /> My dictations
        </button>
        <button type="button" role="tab" aria-selected={tab === 'collections'} className={tab === 'collections' ? 'is-active' : ''} onClick={() => setTab('collections')}>
          <Folder size={15} /> Collections
        </button>
      </div>

      {tab === 'saved' && (
        <section>
          <div className="personal-saved-heading">
            <div><h2>Saved dictations</h2><p>{savedPassages.length} saved {savedPassages.length === 1 ? 'passage' : 'passages'}</p></div>
            {savedPassages.length > 0 && (
              <label className="personal-saved-search">
                <input aria-label="Search saved dictations" placeholder="Search saved" value={savedQuery} onChange={event => setSavedQuery(event.target.value)} />
              </label>
            )}
          </div>
          {savedPassages.length > 0 ? (
            <div className="personal-saved-grid">
              {savedPassages.map(item => (
                <article className="personal-passage-card" key={item.id}>
                  <div className="personal-passage-icon" aria-hidden="true">
                    {item.language === 'Hindi' ? <span lang="hi">हि</span> : <FileText size={18} />}
                  </div>
                  <div className="personal-passage-main">
                    <span className="personal-passage-language">{item.language}</span>
                    <h3 lang={item.language === 'Hindi' ? 'hi' : 'en'}>{item.title}</h3>
                    <p>{item.description}</p>
                    <div className="personal-passage-meta">
                      <span>{item.wpm} playback WPM</span>
                      <span>{wordCount(item.text)} words</span>
                    </div>
                  </div>
                  <div className="personal-passage-actions">
                    <button type="button" className="learning-icon-button" aria-label={`Remove ${item.title} from saved dictations`} onClick={() => progress.toggleFavorite(item.id)}>
                      <Bookmark size={16} fill="currentColor" />
                    </button>
                    <Link href={`/app/practice?id=${encodeURIComponent(item.id)}&mode=dictation`} className="learning-primary" aria-label={`Practice ${item.title}`}>
                      Practice <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="personal-empty">
              <div className="personal-empty-illustration" aria-hidden="true"><Bookmark size={24} /></div>
              <h2>Your saved dictations will appear here</h2>
              <p>Bookmark passages from the library to keep them in one place.</p>
              <Link href="/app/library" className="learning-primary">Browse dictations <ArrowUpRight size={14} /></Link>
            </div>
          )}
        </section>
      )}

      {tab === 'custom' && (
        <div className="personal-custom-layout">
          <div className="learning-panel">
            <div className="learning-panel-heading">
              <div><h2>Add your own dictation</h2><p>Stored locally in this browser.</p></div>
              <Plus size={20} />
            </div>
            <form className="learning-form" onSubmit={event => void save(event)}>
              <label>Title<input value={title} onChange={event => setTitle(event.target.value)} maxLength={120} placeholder="e.g. My daily editorial" /></label>
              <div className="learning-form-row">
                <label>Language<select value={language} onChange={event => setLanguage(event.target.value as 'English' | 'Hindi')}><option>English</option><option>Hindi</option></select></label>
                <label>Save in<select value={folder} onChange={event => setFolder(event.target.value)}><option value="">Unfiled</option>{progress.state.folders.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
              </div>
              <label>Passage<textarea rows={6} value={text} onChange={event => setText(event.target.value)} placeholder="Paste your practice text here…" /></label>
              <div className="learning-form-row">
                <label className="learning-upload"><Upload size={16} /> Import .txt<input type="file" accept=".txt,text/plain" onChange={event => void importText(event.target.files?.[0])} /></label>
                <label className="learning-upload"><FileAudio size={16} /> Optional audio (up to 100 MB)<input type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm" onChange={event => setAudio(event.target.files?.[0] ?? null)} /></label>
              </div>
              <button className="learning-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save dictation'}<Plus size={16} /></button>
            </form>
            {message && <p role="status" className="learning-message">{message}</p>}
          </div>
          <div className="learning-panel">
            <h2>My dictations</h2>
            {visibleCustom.length > 0 ? visibleCustom.map(item => (
              <div className="learning-saved-row" key={item.id}>
                {item.audioRef ? <FileAudio size={19} /> : <FileText size={19} />}
                <div><strong>{item.title}</strong><span>{item.language} · {item.text.split(/\s+/).length} words{item.audioRef ? ' · recording attached' : ''}</span></div>
                <select aria-label={`Folder for ${item.title}`} value={item.folderId ?? ''} onChange={event => progress.moveToFolder(item.id, event.target.value)}>
                  <option value="">Unfiled</option>
                  {progress.state.folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
                <Link href={`/app/practice?id=${encodeURIComponent(item.id)}&mode=dictation`} className="learning-icon-button" aria-label={`Practice ${item.title}`}><ArrowUpRight size={18} /></Link>
                <button className="learning-icon-button" aria-label={deleteId === item.id ? `Confirm delete ${item.title}` : `Delete ${item.title}`} title={deleteId === item.id ? 'Click again to confirm' : 'Delete passage'} onClick={() => void remove(item.id, item.audioRef)}>
                  <Trash2 size={17} />
                </button>
              </div>
            )) : <p>No personal dictations yet. Use the form to add one.</p>}
          </div>
        </div>
      )}

      {tab === 'collections' && (
        <section>
          <div className="personal-collections-heading">
            <div><h2>My collections</h2><p>Folders currently contain your own dictations.</p></div>
          </div>
          <form className="learning-inline-form personal-folder-create" onSubmit={event => {
            event.preventDefault();
            if (folderName.trim()) {
              progress.addFolder(folderName.trim());
              setFolderName('');
            }
          }}>
            <input aria-label="New folder name" placeholder="New collection name" maxLength={60} value={folderName} onChange={event => setFolderName(event.target.value)} />
            <button className="learning-primary" type="submit"><Plus size={16} />Create collection</button>
          </form>
          <div className="personal-collection-grid">
            {progress.state.folders.map(item => {
              const count = progress.state.customDictations.filter(d => d.folderId === item.id).length;
              return (
                <article className="personal-collection-card" key={item.id}>
                  <div className="personal-folder-art" aria-hidden="true"><Folder size={22} /></div>
                  <div><h3>{item.name}</h3><p>{count} {count === 1 ? 'dictation' : 'dictations'}</p></div>
                  <button className="learning-icon-button" aria-label={`Delete folder ${item.name}`} title="Passages become unfiled" onClick={() => progress.deleteFolder(item.id)}><Trash2 size={15} /></button>
                </article>
              );
            })}
          </div>
          {!progress.state.folders.length && (
            <div className="personal-empty compact"><h2>No collections yet</h2><p>Create a collection to organize your own passages.</p></div>
          )}
        </section>
      )}
    </div>
  );
}
