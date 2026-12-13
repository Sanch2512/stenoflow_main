'use client';

import { useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { ArrowRight, ClipboardCheck, Clock3, FileText, GraduationCap, Headphones, History, Keyboard, Scale, Search, Target, X } from 'lucide-react';
import { examPresets } from '@/features/learning/content';
import { dictations } from '@/lib/data';
import type { ProgressState } from '@/lib/store';
import styles from './exams.module.css';

// Preserve the existing guided launch lookup and fallback for every preset.
const passageCategories: Record<string, string> = {
  ssc: 'SSC Stenographer', 'high-court': 'High Court', dsssb: 'DSSSB',
  cpct: 'CPCT', ahc: 'Legal', custom: 'Accuracy',
};

const preparationLinks = [
  { href: '/app/typing', title: 'Warm up with typing', Icon: Keyboard },
  { href: '/app/dictations', title: 'Practise listening', Icon: Headphones },
  { href: '/app/mistakes', title: 'Review your mistakes', Icon: ClipboardCheck },
];

export default function ExamHub({ state, start }: {
  state: ProgressState;
  start: (text: string, title: string, mode: string, duration: number) => void;
}) {
  const [preset, setPreset] = useState(examPresets[0]);
  const [mode, setMode] = useState<'practice' | 'exam'>('practice');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const launching = useRef(false);
  const source = dictations.find(item => item.category === passageCategories[preset.id]) ?? dictations[0];
  const language = /[\u0900-\u097F]/u.test(source.text) ? 'Hindi' : 'English';
  const goal = state.profile.onboarded ? state.profile.targetExam.trim() : '';
  const attempts = state.attempts.filter(attempt => attempt.mode === 'exam');
  const latest = attempts[0];
  const categories = useMemo(
    () => ['All categories', ...Array.from(new Set(examPresets.map(exam => exam.category)))],
    [],
  );
  const filteredPresets = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return examPresets.filter(exam =>
      (category === 'All categories' || exam.category === category)
      && (!normalized || `${exam.name} ${exam.category} ${exam.description}`.toLowerCase().includes(normalized)),
    );
  }, [category, query]);
  function configure(exam: (typeof examPresets)[number], button: HTMLButtonElement) {
    trigger.current = button;
    // The native dialog reads its accessible name and moves focus as it opens.
    flushSync(() => setPreset(exam));
    dialog.current?.showModal();
  }

  return <section className={styles.hub} aria-labelledby="exam-heading">
    <header className={styles.pageHeader}>
      <div className={styles.pageHeaderCopy}>
        <span className={styles.eyebrow}>STENOFLOW EXAM CENTRE</span>
        <h1 id="exam-heading">Prepare with purpose.</h1>
        <p>Choose a configured practice session and review the listening and transcription workflow.</p>
      </div>
      <svg className={styles.pageHeaderArt} viewBox="0 0 180 106" role="img" aria-label="Examination paper, timer and checklist">
        <rect x="22" y="18" width="92" height="72" rx="9" fill="#eef6ff" stroke="#9db0d2"/>
        <rect x="36" y="32" width="64" height="7" rx="3" fill="#4338ca" opacity=".55"/>
        <path d="M36 53h7m7 0h38M36 66h7m7 0h31M36 79h7m7 0h42" stroke="#1d4ed8" strokeWidth="4" strokeLinecap="round" opacity=".38"/>
        <circle cx="142" cy="47" r="27" fill="#172554"/>
        <path d="M142 47V34m0 13l11 7" stroke="#fff" strokeWidth="4" strokeLinecap="round"/>
        <path d="M132 17h20" stroke="#172554" strokeWidth="7" strokeLinecap="round"/>
      </svg>
      <Link className={styles.historyAction} href="/app/analytics" aria-label="Practice history"><History size={17} aria-hidden="true" /> <span>Practice history</span></Link>
    </header>

    <div className={styles.overview}>
      <section className={styles.hero} aria-labelledby="selected-exam">
        <div>
          <p className={styles.eyebrow}>Selected practice preset</p>
          <h2 id="selected-exam">{preset.name}</h2>
          <span>{language} passage · Listening and transcription</span>
          <button className={styles.heroAction} type="button" aria-haspopup="dialog" onClick={event => configure(preset, event.currentTarget)}>Configure mock exam <ArrowRight size={17} aria-hidden="true" /></button>
        </div>
        <span className={styles.heroIcon} aria-hidden="true"><FileText size={53} strokeWidth={1.4} /></span>
      </section>
    </div>
    <div className={styles.preferences}>
      <Target size={18} aria-hidden="true" />
      <div><strong>{goal || 'Preparation preferences'}</strong>{goal && <small>{state.profile.language} practice</small>}</div>
      <Link href="/app/onboarding">{state.profile.onboarded ? 'Edit preferences' : 'Guided setup'} <ArrowRight size={15} aria-hidden="true" /></Link>
    </div>

    <section className={styles.catalogue} aria-labelledby="exam-catalogue">
      <h2 id="exam-catalogue">Examination catalogue</h2>
      <div className={styles.catalogueToolbar}>
        <label className={styles.search}>
          <Search size={16} aria-hidden="true" />
          <input aria-label="Search examination presets" placeholder="Search tests" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <select aria-label="Examination category" value={category} onChange={event => setCategory(event.target.value)}>
          {categories.map(value => <option key={value}>{value}</option>)}
        </select>
      </div>
      <div className={styles.cards}>{filteredPresets.map(exam => {
        const court = /legal|court/iu.test(exam.category);
        const Icon = court ? Scale : exam.category === 'Typing' ? Keyboard : exam.category === 'Stenography' ? GraduationCap : ClipboardCheck;
        return <button key={exam.id} className={styles.option} type="button" data-tone={court ? '1' : exam.category === 'Typing' ? '2' : exam.category === 'Stenography' ? '0' : '3'}
          aria-haspopup="dialog" onClick={event => configure(exam, event.currentTarget)}>
          <span className={styles.optionIcon}><Icon size={19} aria-hidden="true" /></span>
          <span className={styles.optionCopy}><small>{exam.category}</small><strong>{exam.name}</strong><small>{exam.speed} WPM suggested</small></span>
          <ArrowRight size={16} aria-hidden="true" />
        </button>;
      })}</div>
    </section>
    {latest && <section className={styles.activity} aria-labelledby="exam-activity">
      <div><h2 id="exam-activity">Examination activity</h2><p>{latest.title}</p></div>
      <dl className={styles.metrics}>
        <div><dt>Exam attempts on this device</dt><dd>{attempts.length}</dd></div>
        <div><dt>Latest accuracy</dt><dd>{latest.accuracy.toFixed(1)}%</dd></div>
        <div><dt>Latest transcription speed</dt><dd>{latest.netWpm.toFixed(1)} <small>net WPM</small></dd></div>
      </dl>
    </section>}

    <dialog ref={dialog} className={styles.dialog} aria-labelledby="exam-brief" onClose={() => trigger.current?.focus({ preventScroll: true })}>
      <div className={styles.brief}>
        <header className={styles.dialogHeader}>
          <div><p>Exam simulation</p><h2 id="exam-brief">{preset.name}</h2></div>
          <button className={styles.secondary} type="button" aria-label="Close configuration" onClick={() => dialog.current?.close()}><X size={18} aria-hidden="true" /></button>
        </header>
        <dl className={styles.configurationFacts}>
          <div><dt>Category</dt><dd>{preset.category}</dd></div>
          <div><dt>Passage language</dt><dd>{language}</dd></div>
          <div><dt>Suggested practice pace</dt><dd>{preset.speed} WPM</dd></div>
          <div><dt>Practice option</dt><dd>{preset.duration} minutes</dd></div>
        </dl>
        <fieldset className={styles.modeSelection}>
          <legend>Choose a mode</legend>
          <label className={mode === 'practice' ? styles.modeSelected : undefined}>
            <input type="radio" name="exam-mode" value="practice" checked={mode === 'practice'} onChange={() => setMode('practice')} />
            <span><strong>Practice Mode</strong><small>Flexible dictation session with existing playback controls.</small></span>
          </label>
          <label className={mode === 'exam' ? styles.modeSelected : undefined}>
            <input type="radio" name="exam-mode" value="exam" checked={mode === 'exam'} onChange={() => setMode('exam')} />
            <span><strong>Exam Mode</strong><small>Configured two-stage workspace with listening, transcription and submission.</small></span>
          </label>
        </fieldset>
        <p className={styles.modeNote}>
          {mode === 'practice'
            ? `Practice mode uses this preset's ${preset.duration}-minute session duration and existing dictation controls.`
            : 'Exam mode uses the existing workspace timing: 10 minutes listening and 40 minutes transcription. This is a configurable practice workflow, not an official examination replica.'}
        </p>
        <div className={styles.instructions}>
          <ol className={styles.sequence} role="list" aria-label="Session sequence">
            <li><Headphones size={16} aria-hidden="true" />Listen<ArrowRight size={14} aria-hidden="true" /></li>
            <li><Keyboard size={16} aria-hidden="true" />Transcribe<ArrowRight size={14} aria-hidden="true" /></li>
            <li><Clock3 size={16} aria-hidden="true" />Submit</li>
          </ol>
          <p>{mode === 'exam' ? 'Exam Mode keeps separate listening and transcription stages. Pasting is disabled during the simulation.' : 'Practice Mode provides flexible playback and normal practice controls.'}</p>
          <p>{mode === 'exam' ? 'Submit when ready or let the transcription timer submit for you.' : 'Start, pause and replay controls remain available in the existing practice workspace.'}</p>
          {language === 'Hindi' && <p>Use your device’s Unicode Hindi keyboard.</p>}
        </div>
        <footer className={styles.dialogFooter}><button className={styles.primary} type="button" onClick={() => {
          if (launching.current) return;
          launching.current = true;
          start(
            source.text,
            `${preset.name} practice`,
            mode === 'practice' ? 'dictation' : 'exam',
            mode === 'practice' ? preset.duration * 60 : 600,
          );
        }}>{mode === 'exam' ? 'Start exam simulation' : 'Start practice session'} <ArrowRight size={17} aria-hidden="true" /></button></footer>
      </div>
    </dialog>
    {latest && <section className={styles.recent} aria-labelledby="exam-recent">
      <div className={styles.recentHeader}><h2 id="exam-recent">Recent examination attempts</h2><Link href="/app/analytics">View practice history <ArrowRight size={15} aria-hidden="true" /></Link></div>
      <ul>{attempts.slice(0, 3).map(attempt => <li key={attempt.id}>
        <div><strong>{attempt.title}</strong><time dateTime={attempt.createdAt}>{new Date(attempt.createdAt).toLocaleDateString()}</time></div>
        <span>{attempt.netWpm.toFixed(1)} net WPM · {attempt.accuracy.toFixed(1)}% accuracy</span>
      </li>)}</ul>
    </section>}
    <section className={styles.preparation} aria-labelledby="exam-preparation">
      <h2 id="exam-preparation">Prepare for your next mock</h2>
      <div>{preparationLinks.map(({ href, title, Icon }) => <Link key={href} href={href}><Icon size={18} aria-hidden="true" />{title}<ArrowRight size={15} aria-hidden="true" /></Link>)}</div>
    </section>
  </section>;
}
