'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowUpRight, AudioLines, Bookmark, Search, SlidersHorizontal, X } from 'lucide-react';
import { useProgress } from '@/lib/store';
import { dictations, wordCount } from '@/lib/data';
import styles from './library.module.css';

type HistoryFilter = 'All passages' | 'Previously attempted' | 'Not attempted' | 'Saved';
type SortOption = 'Recommended' | 'Speed: low to high' | 'Speed: high to low' | 'Title';

export default function Library() {
  const { state, ready, toggleFavorite } = useProgress();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState('All languages');
  const [difficulty, setDifficulty] = useState('All levels');
  const [category, setCategory] = useState('All categories');
  const [speed, setSpeed] = useState('Any speed');
  const [duration, setDuration] = useState('Any duration');
  const [history, setHistory] = useState<HistoryFilter>('All passages');
  const [sort, setSort] = useState<SortOption>('Recommended');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const all = useMemo(
    () => [...dictations, ...state.customDictations],
    [state.customDictations],
  );

  const categories = useMemo(
    () => ['All categories', ...Array.from(new Set(all.map((item) => item.category)))],
    [all],
  );

  useEffect(() => {
    const collection = searchParams.get('collection');
    if (collection && categories.some((value) => value === collection)) {
      setCategory(collection);
    }
  }, [categories, searchParams]);

  const shown = useMemo(() => {
    const query = search.trim().toLowerCase();
    const results = all.filter((item) => {
      const attempts = state.attempts.filter((attempt) => attempt.dictationId === item.id);
      const saved = state.favorites.includes(item.id);
      const estimatedMinutes = Math.max(1, Math.round(wordCount(item.text) / item.wpm));
      const matchesDuration =
        duration === 'Any duration'
        || (duration === 'Up to 2 min' && estimatedMinutes <= 2)
        || (duration === 'Up to 5 min' && estimatedMinutes <= 5)
        || (duration === 'More than 5 min' && estimatedMinutes > 5);
      const matchesHistory =
        history === 'All passages'
        || (history === 'Previously attempted' && attempts.length > 0)
        || (history === 'Not attempted' && attempts.length === 0)
        || (history === 'Saved' && saved);

      return (
        (!query
          || `${item.title} ${item.description} ${item.category} ${item.language}`
            .toLowerCase()
            .includes(query))
        && (language === 'All languages' || item.language === language)
        && (difficulty === 'All levels' || item.difficulty === difficulty)
        && (category === 'All categories' || item.category === category)
        && (speed === 'Any speed' || item.wpm <= Number(speed))
        && matchesDuration
        && matchesHistory
      );
    });

    if (sort === 'Speed: low to high') return [...results].sort((a, b) => a.wpm - b.wpm);
    if (sort === 'Speed: high to low') return [...results].sort((a, b) => b.wpm - a.wpm);
    if (sort === 'Title') return [...results].sort((a, b) => a.title.localeCompare(b.title));
    return results;
  }, [all, category, difficulty, duration, history, language, search, sort, speed, state.attempts, state.favorites]);

  const activeFilters = [
    language !== 'All languages' ? language : null,
    difficulty !== 'All levels' ? difficulty : null,
    category !== 'All categories' ? category : null,
    speed !== 'Any speed' ? `Up to ${speed} WPM` : null,
    duration !== 'Any duration' ? duration : null,
    history !== 'All passages' ? history : null,
  ].filter((value): value is string => value !== null);

  const clearFilters = () => {
    setSearch('');
    setLanguage('All languages');
    setDifficulty('All levels');
    setCategory('All categories');
    setSpeed('Any speed');
    setDuration('Any duration');
    setHistory('All passages');
  };

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <div className={styles.headerCopy}>
          <div className="eyebrow">PRACTICE LIBRARY</div>
          <h1>Dictation library</h1>
          <p>Listen, transcribe and improve with focused passages for your language and pace.</p>
        </div>
        <svg className={styles.headerVisual} viewBox="0 0 180 94" role="img" aria-label="Headphones, audio waveform and a practice passage">
          <rect x="62" y="12" width="88" height="66" rx="10" fill="#eef6ff" stroke="#b8ccef" />
          <rect x="72" y="23" width="68" height="9" rx="4" fill="#1d4ed8" opacity=".18" />
          <rect x="72" y="38" width="54" height="6" rx="3" fill="#1d4ed8" opacity=".12" />
          <rect x="72" y="49" width="62" height="6" rx="3" fill="#1d4ed8" opacity=".12" />
          <rect x="72" y="60" width="42" height="6" rx="3" fill="#1d4ed8" opacity=".12" />
          <path d="M34 48c0-18 12-31 30-31s30 13 30 31" fill="none" stroke="#0f766e" strokeWidth="7" strokeLinecap="round" />
          <rect x="28" y="43" width="13" height="28" rx="6.5" fill="#0f766e" />
          <rect x="87" y="43" width="13" height="28" rx="6.5" fill="#0f766e" />
          <path d="M22 78h118" stroke="#9fb6d7" strokeWidth="2" strokeLinecap="round" />
          <path d="M18 70v16m8-20v24m8-30v36m8-30v24m8-17v10m8-24v38m8-31v24m8-18v12m8-21v30m8-25v20" fill="none" stroke="#1d4ed8" strokeWidth="2" strokeLinecap="round" opacity=".58" />
        </svg>
        <div className={styles.headerActions}>
          <Link href="/app/folders" className="btn btn-outline">Saved dictations</Link>
          <Link href="/app/practice?id=daily-practice&mode=dictation" className="btn btn-primary">
            Quick start <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <div className={styles.toolbar} aria-label="Dictation search and filters">
        <label className={styles.search}>
          <Search size={16} aria-hidden="true" />
          <input
            aria-label="Search dictations"
            placeholder="Search dictations, topics or examinations..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <select className={styles.select} aria-label="Language" value={language} onChange={(event) => setLanguage(event.target.value)}>
          <option>All languages</option>
          <option>English</option>
          <option>Hindi</option>
        </select>
        <select className={styles.select} aria-label="Difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
          <option>All levels</option>
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>
        <select className={styles.select} aria-label="Collection" value={category} onChange={(event) => setCategory(event.target.value)}>
          {categories.map((value) => <option key={value}>{value}</option>)}
        </select>
        <select className={styles.select} aria-label="Maximum dictation speed" value={speed} onChange={(event) => setSpeed(event.target.value)}>
          <option>Any speed</option>
          <option value="60">Up to 60 WPM</option>
          <option value="70">Up to 70 WPM</option>
          <option value="80">Up to 80 WPM</option>
          <option value="90">Up to 90 WPM</option>
          <option value="100">Up to 100 WPM</option>
          <option value="120">Up to 120 WPM</option>
        </select>
        <select className={styles.select} aria-label="Estimated duration" value={duration} onChange={(event) => setDuration(event.target.value)}>
          <option>Any duration</option>
          <option>Up to 2 min</option>
          <option>Up to 5 min</option>
          <option>More than 5 min</option>
        </select>
        <button
          type="button"
          className={styles.mobileFilterButton}
          aria-expanded={mobileFiltersOpen}
          aria-controls="library-mobile-filter-panel"
          onClick={() => setMobileFiltersOpen(open => !open)}
        >
          <SlidersHorizontal size={15} aria-hidden="true" />
          Filters
        </button>
      </div>

      {mobileFiltersOpen && (
        <div className={styles.mobileFilterPanel} id="library-mobile-filter-panel" role="region" aria-label="Additional dictation filters">
          <select className={styles.select} aria-label="Difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
            <option>All levels</option>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
          <select className={styles.select} aria-label="Collection" value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((value) => <option key={value}>{value}</option>)}
          </select>
          <select className={styles.select} aria-label="Estimated duration" value={duration} onChange={(event) => setDuration(event.target.value)}>
            <option>Any duration</option>
            <option>Up to 2 min</option>
            <option>Up to 5 min</option>
            <option>More than 5 min</option>
          </select>
          <select className={styles.select} aria-label="Practice history filter" value={history} onChange={(event) => setHistory(event.target.value as HistoryFilter)}>
            <option>All passages</option>
            <option>Previously attempted</option>
            <option>Not attempted</option>
            <option>Saved</option>
          </select>
          <button type="button" className={styles.mobileClearButton} onClick={clearFilters}>
            <X size={14} aria-hidden="true" /> Clear filters
          </button>
        </div>
      )}

      <div className={styles.secondaryToolbar}>
        <div className={styles.activeFilters}>
          {activeFilters.map((filter) => (
            <span className={styles.filterChip} key={filter}>{filter}</span>
          ))}
          {(activeFilters.length > 0 || search.trim()) && (
            <button className={styles.clearButton} type="button" onClick={clearFilters}>
              <X size={13} aria-hidden="true" /> Clear filters
            </button>
          )}
        </div>
        <div className={styles.resultsMeta}>
          <span aria-live="polite">{shown.length} of {all.length} passages</span>
          <label className={styles.historyControl}>
            <span>History</span>
            <select
              className={`${styles.select} ${styles.sortSelect}`}
              aria-label="Practice history filter"
              value={history}
              onChange={(event) => setHistory(event.target.value as HistoryFilter)}
            >
              <option>All passages</option>
              <option>Previously attempted</option>
              <option>Not attempted</option>
              <option>Saved</option>
            </select>
          </label>
          <select
            className={`${styles.select} ${styles.sortSelect}`}
            aria-label="Sort dictations"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOption)}
          >
            <option>Recommended</option>
            <option>Speed: low to high</option>
            <option>Speed: high to low</option>
            <option>Title</option>
          </select>
        </div>
      </div>

      {!ready ? (
        <div className={styles.grid} aria-busy="true">
          {[0, 1, 2].map((item) => <div className="skeleton" key={item} />)}
        </div>
      ) : (
        <div className={styles.grid}>
          {shown.map((item) => {
            const attempts = state.attempts.filter((attempt) => attempt.dictationId === item.id);
            const best = attempts.sort((a, b) => b.accuracy - a.accuracy)[0];
            const words = wordCount(item.text);
            const approximateMinutes = Math.max(1, Math.round(words / item.wpm));
            const saved = state.favorites.includes(item.id);

            return (
              <article className={styles.card} data-language={item.language} key={item.id}>
                <div className={styles.cardTop}>
                  <div className={styles.identity}>
                    <span className={styles.identityIcon} aria-hidden="true">
                      <AudioLines size={19} />
                    </span>
                    <div className={styles.identityText}>
                      <strong>{item.language}</strong>
                      <span>{item.audioRef ? 'Recorded audio available' : item.audioUrl ? 'Audio available' : 'Browser voice available'}</span>
                    </div>
                  </div>
                  <button
                    className={`${styles.bookmark} ${saved ? styles.bookmarkSaved : ''}`}
                    type="button"
                    aria-pressed={saved}
                    aria-label={saved ? `Remove ${item.title} from saved dictations` : `Save ${item.title} to saved dictations`}
                    onClick={() => toggleFavorite(item.id)}
                  >
                    <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
                  </button>
                </div>

                <div className={styles.cardBody}>
                  <span className={styles.category}>{item.category}</span>
                  <h2 lang={item.language === 'Hindi' ? 'hi' : 'en'}>{item.title}</h2>
                  <p>{item.description}</p>
                  <div className={styles.metrics} aria-label="Passage information">
                    <span className={`${styles.metric} ${styles.metricSpeed}`}>
                      <strong>{item.wpm}</strong>
                      Playback WPM
                    </span>
                    <span className={styles.metric}>
                      <strong>{approximateMinutes} min</strong>
                      Approx. duration
                    </span>
                    <span className={styles.metric}>
                      <strong>{words}</strong>
                      Words
                    </span>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  {best ? (
                    <div className={styles.statusGroup}>
                      <span className={`${styles.status} ${best.accuracy > 0 ? styles.statusCompleted : styles.statusAttempted}`}>
                        Best accuracy {best.accuracy.toFixed(1)}%
                      </span>
                      <span className={styles.resultDetail}>
                        {best.netWpm.toFixed(1)} net transcription WPM · {attempts.length} completed {attempts.length === 1 ? 'session' : 'sessions'}
                      </span>
                      <Link className={styles.historyLink} href="/app/analytics">View previous attempts</Link>
                    </div>
                  ) : (
                    <div className={styles.statusGroup}>
                      <span className={styles.status}>
                        {attempts.length > 0 ? 'Practised · no completed result' : 'Not attempted'}
                      </span>
                    </div>
                  )}
                  <Link
                    className={styles.practice}
                    href={`/app/practice?id=${encodeURIComponent(item.id)}&mode=dictation`}
                    aria-label={`Practice ${item.title}`}
                  >
                    Practice <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}

          {shown.length === 0 && (
            <div className={styles.empty} role="status">
              <span className={styles.emptyIcon} aria-hidden="true">
                <SlidersHorizontal size={24} />
              </span>
              <h2>No matching dictations</h2>
              <p>Try another search or clear the active filters.</p>
              <button className="btn btn-outline" type="button" onClick={clearFilters}>Clear filters</button>
            </div>
          )}
        </div>
      )}

      <p className={styles.count}>
        Durations are approximate and based on passage word count and playback WPM.
        Browser voice playback is available for passages without recorded audio.
      </p>
    </div>
  );
}
