'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BookOpen, ChevronRight, Filter } from 'lucide-react';
import { useProgress } from '@/lib/store';

type Progress = ReturnType<typeof useProgress>;
type MistakeRow = {
  expected: string;
  actual: string;
  type: string;
  count: number;
  date: string;
  language: 'English' | 'Hindi';
  mode: string;
  sourceTitle: string;
};

const labelForType = (type: string) => {
  if (type === 'missing') return 'Omitted';
  if (type === 'extra') return 'Inserted';
  if (type === 'punctuation') return 'Punctuation';
  if (type === 'replacement') return 'Substitution';
  return 'Other';
};

export default function WeakReview({
  progress,
  start,
  section,
}: {
  progress: Progress;
  start: (text: string, title: string, mode?: string, duration?: number) => void;
  section: string;
}) {
  const mistakes = useMemo(() => {
    const map = new Map<string, MistakeRow>();
    for (const attempt of progress.state.attempts) {
      const language: 'English' | 'Hindi' =
        /[\u0900-\u097F]/u.test(attempt.referenceText) ? 'Hindi' : 'English';
      for (const error of attempt.mistakes) {
        const expected = error.expected?.trim() ?? '';
        const actual = error.actual?.trim() ?? '';
        if (!expected && !actual) continue;
        const type = typeof error.type === 'string' ? error.type : 'replacement';
        const key = `${language}|${type}|${expected.normalize('NFC')}|${actual.normalize('NFC')}`;
        const previous = map.get(key);
        map.set(key, {
          expected,
          actual,
          type,
          count: (previous?.count ?? 0) + 1,
          date: attempt.createdAt,
          language,
          mode: attempt.mode,
          sourceTitle: attempt.title,
        });
      }
    }
    return [...map.values()].sort((a, b) => b.count - a.count || b.date.localeCompare(a.date));
  }, [progress.state.attempts]);

  const [language, setLanguage] = useState('All languages');
  const [category, setCategory] = useState('All mistake types');
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [mastered, setMastered] = useState<string[]>([]);

  const visible = mistakes.filter(row =>
    (language === 'All languages' || row.language === language)
    && (category === 'All mistake types' || labelForType(row.type) === category),
  );

  if (!mistakes.length) {
    return (
      <div className="mistake-empty">
        <div className="mistake-empty-art" aria-hidden="true"><BookOpen size={24} /></div>
        <h2>No recorded mistakes yet</h2>
        <p>Complete a typing or dictation session to build your personal mistake list.</p>
        <Link className="learning-primary" href="/app/practice">
          Start a practice session <ArrowUpRight size={16} />
        </Link>
      </div>
    );
  }

  const active = visible[index % Math.max(1, visible.length)] ?? visible[0];
  const repeated = [...mistakes]
    .filter(row => row.count >= 2)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
  const omitted = mistakes.filter(row => row.type === 'missing').reduce((sum, row) => sum + row.count, 0);
  const inserted = mistakes.filter(row => row.type === 'extra').reduce((sum, row) => sum + row.count, 0);
  const substituted = mistakes.filter(row => row.type === 'replacement').reduce((sum, row) => sum + row.count, 0);
  const punctuation = mistakes.filter(row => row.type === 'punctuation').reduce((sum, row) => sum + row.count, 0);

  function check(event: FormEvent) {
    event.preventDefault();
    if (!active) return;
    const match = answer.trim().normalize('NFC').toLocaleLowerCase()
      === active.expected.normalize('NFC').toLocaleLowerCase();
    setCorrect(match);
    setChecked(true);
    if (match) {
      setMastered(current =>
        current.includes(active.expected) ? current : [...current, active.expected],
      );
    }
  }

  function next() {
    setIndex(value => value + 1);
    setAnswer('');
    setChecked(false);
    setCorrect(false);
  }

  const primaryCount = Math.max(omitted, inserted, substituted, punctuation);
  const dominantType =
    primaryCount === omitted ? 'Omitted words'
      : primaryCount === inserted ? 'Inserted words'
        : primaryCount === substituted ? 'Substitutions'
          : primaryCount === punctuation ? 'Punctuation differences'
            : 'Recorded mistakes';
  const recommendationHref =
    active?.language === 'Hindi' ? '/app/library' : '/app/dictations';

  if (section === 'spellings') {
    return (
      <div className="mistake-review-layout">
        <div className="mistake-summary-grid">
          <div><span>Words to revisit</span><strong>{mistakes.length}</strong></div>
          <div><span>Recorded mistakes</span><strong>{mistakes.reduce((sum, row) => sum + row.count, 0)}</strong></div>
          <div><span>Correct in this review</span><strong>{mastered.length}</strong></div>
        </div>
        {active && (
          <div className="mistake-flashcard">
            <span className="learning-eyebrow">WORD {index % visible.length + 1} OF {visible.length}</span>
            <span className={`mistake-type mistake-type-${active.type}`}>{labelForType(active.type)}</span>
            <p>Your previous entry</p>
            <h2 lang={active.language === 'Hindi' ? 'hi' : 'en'}>
              {active.actual || '(word omitted)'}
            </h2>
            <form className="learning-spelling-form" onSubmit={check}>
              <label htmlFor="spelling-answer">Type the correct word</label>
              <input id="spelling-answer" lang={active.language === 'Hindi' ? 'hi' : 'en'} autoComplete="off" value={answer} onChange={event => {
                setAnswer(event.target.value);
                setChecked(false);
              }} />
              <button className="learning-secondary" type="submit" disabled={!answer.trim()}>Check answer</button>
            </form>
            {checked && (
              <div className="learning-spelling-result" role="status">
                {correct ? 'Correct. Well done.' : <>Review: <strong>{active.expected}</strong>. Try again before moving on.</>}
              </div>
            )}
            <button className="learning-primary" type="button" onClick={next}>
              Next word <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mistake-review-layout">
      <div className="mistake-summary-grid">
        <div><span>Unique mistakes</span><strong>{mistakes.length}</strong></div>
        <div><span>Recorded occurrences</span><strong>{mistakes.reduce((sum, row) => sum + row.count, 0)}</strong></div>
        <div><span>Repeated patterns</span><strong>{repeated.length}</strong></div>
      </div>

      <div className="mistake-toolbar">
        <label>
          <Filter size={15} aria-hidden="true" />
          <select aria-label="Filter mistakes by language" value={language} onChange={event => {
            setLanguage(event.target.value);
            setIndex(0);
          }}>
            <option>All languages</option>
            <option>English</option>
            <option>Hindi</option>
          </select>
        </label>
        <label>
          <select aria-label="Filter mistakes by type" value={category} onChange={event => {
            setCategory(event.target.value);
            setIndex(0);
          }}>
            <option>All mistake types</option>
            <option>Omitted</option>
            <option>Inserted</option>
            <option>Substitution</option>
            <option>Punctuation</option>
          </select>
        </label>
        <span aria-live="polite">{visible.length} {visible.length === 1 ? 'mistake' : 'mistakes'}</span>
      </div>

      <div className="mistake-breakdown" aria-label="Recorded mistake breakdown">
        {[
          ['Omitted', omitted, 'missing'],
          ['Inserted', inserted, 'extra'],
          ['Substitutions', substituted, 'replacement'],
          ['Punctuation', punctuation, 'punctuation'],
        ].map(([label, count, type]) => (
          <div className={`mistake-breakdown-row mistake-breakdown-${type}`} key={String(label)}>
            <span>{label}</span>
            <strong>{count}</strong>
          </div>
        ))}
      </div>

      <section className="mistake-guidance" aria-labelledby="mistake-guidance-heading">
        <div>
          <span className="learning-eyebrow">NEXT PRACTICE</span>
          <h2 id="mistake-guidance-heading">{dominantType}</h2>
          <p>
            {repeated.length
              ? 'These categories are supported by recorded session data. Review the words below before repeating a related exercise.'
              : 'There is not enough repeated history for a long-term pattern. These are this session’s available recorded mistakes.'}
          </p>
        </div>
        <Link className="learning-primary" href={recommendationHref}>
          Browse suitable practice <ArrowUpRight size={15} />
        </Link>
      </section>

      {visible.length > 0 ? (
        <div className="mistake-card-list">
          {visible.slice(0, 100).map(row => (
            <article className={`mistake-card mistake-card-${row.type}`} key={`${row.language}|${row.type}|${row.expected}|${row.actual}|${row.date}|${row.sourceTitle}`}>
              <div className="mistake-card-label">
                <span className={`mistake-type mistake-type-${row.type}`}>{labelForType(row.type)}</span>
                <span>{row.language} · {row.mode}</span>
              </div>
              <dl>
                <div>
                  <dt>Expected</dt>
                  <dd lang={row.language === 'Hindi' ? 'hi' : 'en'}>{row.expected || '(not applicable)'}</dd>
                </div>
                <div>
                  <dt>Entered</dt>
                  <dd lang={row.language === 'Hindi' ? 'hi' : 'en'}>{row.actual || 'Omitted'}</dd>
                </div>
              </dl>
              <div className="mistake-card-meta">
                <span>{row.count} {row.count === 1 ? 'occurrence' : 'occurrences'}</span>
                <span>{row.sourceTitle}</span>
                <time dateTime={row.date}>{new Date(row.date).toLocaleDateString()}</time>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mistake-empty compact">
          <h2>No mistakes match these filters</h2>
          <p>Change the language or mistake type to see another recorded result.</p>
        </div>
      )}
    </div>
  );
}
