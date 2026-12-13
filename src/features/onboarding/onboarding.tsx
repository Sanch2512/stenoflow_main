'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, ArrowRight, BookOpen, Check, Clock3, GraduationCap, Keyboard,
  Landmark, Languages, ListChecks, Sprout, Target, Timer, TrendingUp, Trophy,
} from 'lucide-react';
import PracticeWorkspace from '@/features/practice/practice-workspace';
import { TYPING_LAYOUTS, getTypingLayout } from '@/features/typing/layouts';
import { dictations, examNames } from '@/lib/data';
import { useProgress, type Attempt, type Profile } from '@/lib/store';
import { BaselineKeyboard, BaselinePassage } from './baseline-tools';
import styles from './onboarding.module.css';

type LayoutId = (typeof TYPING_LAYOUTS)[number]['id'];
type Level = 'beginner' | 'regular' | 'skill-test';
type Choice = { id: string; title: ReactNode; detail: string; icon: ReactNode; tone?: 'blue' | 'amber' | 'violet' | 'green' };

const stages = [
  { label: 'Exam', title: 'Which exam are you preparing for?', detail: 'Choose a target to find practice that fits your preparation.' },
  { label: 'Keyboard', title: 'How do you prefer to practise?', detail: 'Choose your language and the layout you want to use in typing lessons.' },
  { label: 'Goals', title: 'Where are you in your preparation?', detail: 'Set a practice routine that fits your time and experience.' },
  { label: 'Baseline', title: 'Discover your starting point', detail: 'Try a short copy-typing exercise to measure your typing speed and accuracy.' },
  { label: 'Next step', title: 'Start with a clear next step', detail: 'Your recommendation uses your choices and any baseline result from this setup.' },
];
const stageMarks = [GraduationCap, Languages, TrendingUp, Timer, Check];

const examCards: Choice[] = [
  { id: 'SSC Stenographer', title: 'SSC Stenographer', detail: 'Grade C and Grade D preparation.', icon: <GraduationCap size={22} /> },
  { id: 'High Court', title: 'High Court', detail: 'Practice with formal and legal passages.', icon: <Landmark size={22} />, tone: 'blue' },
  { id: 'DSSSB', title: 'DSSSB', detail: 'Practise administrative vocabulary and dictation.', icon: <BookOpen size={22} />, tone: 'amber' },
  { id: 'CPCT', title: 'CPCT', detail: 'Build accuracy in English or Hindi typing.', icon: <Keyboard size={22} />, tone: 'violet' },
  { id: 'Personal improvement', title: 'Personal improvement', detail: 'Build a routine around your own goals.', icon: <Target size={22} /> },
];

const levels: (Choice & { id: Level; title: string })[] = [
  { id: 'beginner', title: 'Beginner', detail: 'Build typing or stenography fundamentals.', icon: <Sprout size={24} />, tone: 'green' },
  { id: 'regular', title: 'Practising regularly', detail: 'Improve accuracy, rhythm and speed.', icon: <TrendingUp size={24} />, tone: 'blue' },
  { id: 'skill-test', title: 'Preparing for the final skill test', detail: 'Focus practice on your target exam.', icon: <Trophy size={24} />, tone: 'amber' },
];

const goalPresets = ['10', '20', '30'];
const goalDescriptions: Record<string, string> = { '10': 'Light', '20': 'Steady', '30': 'Focused', custom: 'Set your own pace' };
const layoutDescriptions: Record<LayoutId, string> = {
  en_qwerty: 'Standard English keyboard.',
  hi_inscript: 'Unicode Hindi · InScript key positions.',
  hi_remington: 'Unicode Hindi · Remington key positions.',
  hi_krutidev: 'Legacy key order. The tutor shows Unicode feedback.',
};

function Options({ name, label, options, value, onChange }: {
  name: string;
  label: string;
  options: Choice[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className={styles.group} data-options={name}>
      <legend>{label}</legend>
      <div className={styles.grid}>
        {options.map(option => (
          <label key={option.id} className={styles.option} data-tone={option.tone}>
            <input type="radio" name={name} value={option.id} checked={value === option.id}
              onChange={() => onChange(option.id)} />
            <span className={styles.icon} aria-hidden="true">{option.icon}</span>
            <span className={styles.optionText}><strong>{option.title}</strong><small>{option.detail}</small></span>
            <span className={styles.radio} aria-hidden="true"><Check size={14} /></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function recommendation(exam: string, language: Profile['language'], layout: LayoutId, level: Level, result: Attempt | undefined) {
  const typingHref = `/app/typing?layout=${layout}`;
  if (level === 'beginner' || (result && result.accuracy < 90)) {
    return {
      title: 'Build accuracy with a typing lesson',
      detail: result && result.accuracy < 90
        ? `Start with a focused ${getTypingLayout(layout).name} lesson before adding speed work for ${exam}.`
        : `Start with the fundamentals on ${getTypingLayout(layout).name} and work towards your preparation goal.`,
      href: typingHref,
    };
  }
  if (exam === 'CPCT' || layout === 'hi_krutidev') {
    return {
      title: 'Practise with your chosen keyboard',
      detail: `Use the ${getTypingLayout(layout).name} tutor for guided practice with its key mappings.`,
      href: typingHref,
    };
  }
  const sources = dictations.filter(item => item.language === language && !item.premium);
  const matches = sources.filter(item => item.category === exam ||
    (exam === 'SSC Stenographer' && item.category.startsWith('SSC')));
  const passage = (level === 'skill-test' && matches.find(item => item.difficulty === 'Advanced')) ||
    matches[0] || sources.find(item => item.difficulty === 'Intermediate') || sources[0];
  return {
    title: 'Continue with a passage',
    detail: matches.length
      ? `Practise with “${passage.title}”, a ${language} passage in the ${exam} collection.`
      : `Use “${passage.title}” to build consistency with a general ${language} passage.`,
    href: `/app/practice?mode=typing&id=${passage.id}`,
  };
}

export default function Onboarding() {
  const { ready, accountMode } = useProgress();
  if (!ready) return <p role="status">Loading your practice preferences…</p>;
  return <OnboardingEntry key={accountMode} />;
}

function OnboardingEntry() {
  const { state: { profile }, storageError } = useProgress();
  const [review, setReview] = useState(false);
  const [initiallyComplete] = useState(profile.onboarded);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (initiallyComplete && !review) heading.current?.focus();
  }, [initiallyComplete, review]);

  if (!initiallyComplete || review) return <Setup cancelReview={review ? () => setReview(false) : undefined} />;

  return (
    <section className={styles.root} aria-labelledby="onboarding-complete">
      <div className={styles.panel}>
        <h1 id="onboarding-complete" ref={heading} tabIndex={-1}>Your practice profile is set up</h1>
        <dl className={styles.summary}>
          <div><dt>Target exam</dt><dd>{profile.targetExam}</dd></div>
          <div><dt>Language</dt><dd>{profile.language}</dd></div>
          <div><dt>Daily goal</dt><dd>{profile.dailyMinutes} minutes</dd></div>
        </dl>
        <div className={styles.actions}>
          <Link className={styles.quiet} href="/app/profile">Review my profile</Link>
          <button className={styles.quiet} type="button" onClick={() => setReview(true)}>Review guided setup</button>
          <Link className={styles.primary} href="/app/library">Continue practising <ArrowRight size={17} /></Link>
        </div>
        {storageError && <p className={styles.error} role="alert">{storageError}</p>}
      </div>
    </section>
  );
}

function Setup({ cancelReview }: { cancelReview?: () => void }) {
  const router = useRouter();
  const { state, updateProfile, storageError } = useProgress();
  const { profile } = state;
  const [step, setStep] = useState(0);
  const [exam, setExam] = useState(profile.targetExam || 'Personal improvement');
  const [language, setLanguage] = useState(profile.language);
  const [layout, setLayout] = useState<LayoutId>(profile.language === 'Hindi' ? 'hi_inscript' : 'en_qwerty');
  const [level, setLevel] = useState<Level>('beginner');
  const [customMinutes, setCustomMinutes] = useState(String(profile.dailyMinutes));
  const [goal, setGoal] = useState(goalPresets.includes(customMinutes) ? customMinutes : 'custom');
  const minutes = goal === 'custom' ? customMinutes : goal;
  const [speed, setSpeed] = useState(profile.currentWpm > 0 ? String(profile.currentWpm) : '');
  const [baselineStart, setBaselineStart] = useState<string | null>(null);
  const [baselineAttempt, setBaselineAttempt] = useState<Attempt | null>();
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [assessmentSkipped, setAssessmentSkipped] = useState(false);
  const [destination, setDestination] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const baseline = dictations.find(item => item.id === (language === 'Hindi' ? 'hindi-education' : 'daily-practice'))!;
  const measured = assessmentSkipped ? undefined : baselineAttempt ?? undefined;
  const hasBaselineAttempt = baselineAttempt !== undefined;
  const practising = step === 3 && !!baselineStart && !assessmentSkipped && !hasBaselineAttempt;
  const current = stages[step];
  const StageMark = stageMarks[step];
  const layouts = TYPING_LAYOUTS.filter(item => item.id.startsWith(language === 'Hindi' ? 'hi_' : 'en_'));
  const otherExams = [...new Set([...examNames, exam])].filter(item => !examCards.some(card => card.id === item));

  useEffect(() => {
    heading.current?.focus();
  }, [step, baselineStart, hasBaselineAttempt, profile.onboarded]);

  function changeLanguage(value: string) {
    const next = value === 'Hindi' ? 'Hindi' : 'English';
    setLanguage(next);
    setLayout(next === 'Hindi' ? 'hi_inscript' : 'en_qwerty');
    setBaselineStart(null);
    setBaselineAttempt(undefined);
  }

  function continueSetup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStep(step + 1);
  }

  function skipAssessment() {
    setAssessmentSkipped(true);
    setStep(4);
  }

  const next = recommendation(exam, language, layout, level, measured);
  function save(href: string) {
    setDestination(href);
    updateProfile({
      targetExam: exam, language, dailyMinutes: Number(minutes),
      currentWpm: speed === '' ? 0 : Number(speed), onboarded: true,
    });
  }

  useEffect(() => {
    if (destination && profile.onboarded) router.push(destination);
  }, [destination, profile.onboarded, router]);

  return (
    <section className={styles.root} data-stage={step + 1} data-practising={practising || undefined} aria-labelledby="onboarding-heading">
      <header className={styles.header}>
        <span className={styles.brand}><span className={styles.brandMark}><Target size={17} aria-hidden="true" /></span> StenoFlow setup</span>
        {cancelReview
          ? <button className={styles.quiet} type="button" disabled={!!destination} onClick={cancelReview}>Cancel review</button>
          : <Link href="/app/dashboard" className={styles.quiet}>Exit setup</Link>}
      </header>
      <div className={styles.progress}>
        <p role="status">{current.label} · Step {step + 1} of {stages.length}</p>
        <ol aria-label="Setup progress">
          {stages.map((stage, index) => {
            const skipped = index === 3 && step > index && assessmentSkipped;
            return (
              <li key={stage.label} aria-current={index === step ? 'step' : undefined}
                data-state={skipped ? 'skipped' : index < step ? 'done' : index === step ? 'current' : 'upcoming'}>
                <span aria-hidden="true">{index < step && !skipped ? <Check size={15} /> : index + 1}</span>
                <span>{stage.label}{skipped ? ' (skipped)' : index < step && <span className={styles.srOnly}> (complete)</span>}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className={styles.panel}>
        <div className={styles.stageHeading}>
          <div>
            <h1 id="onboarding-heading" tabIndex={-1} ref={heading}>{practising ? 'Baseline typing practice' : current.title}</h1>
            {!practising && <p className={styles.intro}>{current.detail}</p>}
          </div>
          {!practising && <span className={styles.stageMark} aria-hidden="true">
            <svg viewBox="0 0 96 64" className={styles.stageArtwork}>
              <ellipse cx="46" cy="49" rx="38" ry="10" fill="currentColor" opacity=".16" />
              <path d="M17 25 38 11l38 8-20 15z" fill="currentColor" opacity=".36" />
              <path d="m17 25 39 9v20L17 44z" fill="currentColor" opacity=".62" />
              <path d="m56 34 20-15v20L56 54z" fill="currentColor" opacity=".84" />
              <path d="M81 7v12m-6-6h12M10 19v8m-4-4h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <StageMark size={30} strokeWidth={1.8} />
          </span>}
        </div>
        {cancelReview && step === 0 && <p className={styles.hint}>Saved preferences are prefilled. Choose a keyboard layout and level for this session.</p>}

        {step < 3 && (
          <form onSubmit={continueSetup}>
            {step === 0 && <>
              <Options name="exam" label="Target exam" options={examCards} value={exam} onChange={setExam} />
              <label className={styles.field}>Other supported targets
                <select value={otherExams.includes(exam) ? exam : ''} onChange={event => {
                  if (event.target.value) setExam(event.target.value);
                }}>
                  <option value="" disabled>Choose another target</option>
                  {otherExams.map(item => <option key={item}>{item}</option>)}
                </select>
              </label>
            </>}

            {step === 1 && <>
              <Options name="language" label="Practice language" value={language} onChange={changeLanguage}
                options={[
                  { id: 'English', title: 'English', detail: 'English typing and dictation', icon: 'Aa' },
                  { id: 'Hindi', title: <span lang="hi">हिन्दी</span>, detail: 'Hindi typing and dictation', icon: <span lang="hi">अ आ</span>, tone: 'violet' },
                ]} />
              <Options name="layout" label="Keyboard layout" value={layout}
                onChange={value => setLayout(value as LayoutId)}
                options={layouts.map(item => ({
                  id: item.id, title: item.name, detail: layoutDescriptions[item.id], icon: <Keyboard size={22} />,
                }))} />
              {language === 'Hindi' && <p className={styles.hint}>The layout applies in the typing tutor. The baseline uses your device’s Unicode Hindi input.</p>}
            </>}

            {step === 2 && <>
              <Options name="level" label="Preparation level" options={levels} value={level}
                onChange={value => setLevel(value as Level)} />
              <fieldset className={styles.group}>
                <legend>Daily practice</legend>
                <div className={styles.presets}>
                  {[...goalPresets, 'custom'].map(preset => <label key={preset}>
                    <input type="radio" name="daily-goal" value={preset} checked={goal === preset} onChange={() => setGoal(preset)} />
                    <span><Clock3 size={17} aria-hidden="true" /><strong>{preset === 'custom' ? 'Custom' : `${preset} min`}</strong><small>{goalDescriptions[preset]}</small></span>
                  </label>)}
                </div>
              </fieldset>
              <div className={styles.grid}>
                {goal === 'custom' && <label className={styles.field}>Custom duration (minutes)
                  <input type="number" min={5} max={240} step={1} required value={minutes}
                    aria-describedby="onboarding-minutes" onChange={event => setCustomMinutes(event.target.value)} />
                  <small id="onboarding-minutes">Choose 5 to 240 minutes per day.</small>
                </label>}
                <label className={styles.field}>Current typing speed (WPM)
                  <input type="number" min={0} max={300} step={1} value={speed}
                    aria-describedby="onboarding-speed" onChange={event => setSpeed(event.target.value)} />
                  <small id="onboarding-speed">Optional. Leave blank if you’re unsure.</small>
                </label>
              </div>
            </>}

            <div className={styles.actions}>
              {step > 0
                ? <button className={styles.quiet} type="button" onClick={() => setStep(step - 1)}><ArrowLeft size={17} /> Back</button>
                : !cancelReview && <Link className={styles.quiet} href="/app/library">Explore practice</Link>}
              <button className={styles.primary} type="submit">Continue <ArrowRight size={17} /></button>
            </div>
          </form>
        )}

        {step === 3 && <>
          {measured ? <p className={styles.callout} role="status"><Check size={20} aria-hidden="true" /> Baseline recorded. Continue for your results and recommendation.</p>
            : practising
              ? <div className={styles.baselineWorkspace}>
                  <PracticeWorkspace key={baselineStart} dictationId={baseline.id} mode="typing" duration={60} baselineEditor={{
                    draftId: baselineStart!,
                    virtualKeyboardOpen: keyboardOpen,
                    renderKeyboard: editor => <BaselineKeyboard layout={layout} editor={editor} open={keyboardOpen} onToggle={() => setKeyboardOpen(open => !open)} />,
                    renderReference: (reference, editor) => <BaselinePassage reference={reference} editor={editor} language={language} />,
                    onComplete: setBaselineAttempt,
                  }} />
                </div>
              : <div className={styles.assessment}>
                  <span className={styles.icon}><Clock3 size={22} aria-hidden="true" /></span>
                  <div>
                    <p className={styles.metadata}><Timer size={15} aria-hidden="true" /> 1 minute · {language} · Copy typing</p>
                    <h2 lang={language === 'Hindi' ? 'hi' : 'en'}>{baseline.title}</h2>
                    {hasBaselineAttempt && <p role="status">No text was entered. Try again or skip to your recommendation.</p>}
                    <p>Use a physical keyboard for a desktop-style baseline. Attempts and drafts are stored on this device.</p>
                    {language === 'Hindi' && <p>Use your device’s Unicode Hindi input. The typing tutor provides {getTypingLayout(layout).name} key mapping.</p>}
                  </div>
                </div>}
          <div className={styles.actions}>
            <button type="button" className={styles.quiet} onClick={() => setStep(2)}><ArrowLeft size={17} /> Back</button>
            {!measured && <button type="button" className={styles.quiet} onClick={skipAssessment}>Skip assessment and explore</button>}
            {measured ? <button type="button" className={styles.primary} onClick={() => setStep(4)}>See my next step <ArrowRight size={17} /></button>
              : (!baselineStart || assessmentSkipped || hasBaselineAttempt) && <button type="button" className={styles.primary} onClick={() => {
                setAssessmentSkipped(false);
                setBaselineAttempt(undefined);
                setKeyboardOpen(false);
                setBaselineStart(crypto.randomUUID());
              }}>{hasBaselineAttempt ? 'Retry baseline practice' : 'Start baseline practice'} <ArrowRight size={17} /></button>}
          </div>
        </>}

        {step === 4 && <>
          <div className={styles.recommendation}>
            <span className={styles.icon}><ListChecks size={22} aria-hidden="true" /></span>
            <div><h2>{next.title}</h2><p>{next.detail}</p></div>
          </div>
          <dl className={styles.summary}>
            <div><dt><GraduationCap size={16} aria-hidden="true" />Target exam</dt><dd>{exam}</dd></div>
            <div><dt><Languages size={16} aria-hidden="true" />Language and layout</dt><dd>{language} · {getTypingLayout(layout).name}</dd></div>
            <div><dt><TrendingUp size={16} aria-hidden="true" />Preparation level</dt><dd>{levels.find(item => item.id === level)?.title}</dd></div>
            <div><dt><Clock3 size={16} aria-hidden="true" />Daily goal</dt><dd>{minutes} minutes</dd></div>
          </dl>
          {measured && <dl className={styles.results} aria-label="Measured baseline results">
              <div><dt>Copy-typing speed</dt><dd>{measured.netWpm} net WPM</dd></div>
              <div><dt>Word accuracy</dt><dd>{measured.accuracy}%</dd></div>
          </dl>}
          {assessmentSkipped && <p className={styles.hint}>Baseline skipped. You can try it later from your practice profile.</p>}
          <div className={styles.actions}>
            <button type="button" className={styles.quiet} disabled={!!destination} onClick={() => setStep(3)}><ArrowLeft size={17} /> Back</button>
            <button type="button" className={styles.quiet} disabled={!!destination} onClick={() => save('/app/dashboard')}>Save and go to dashboard</button>
            <button type="button" className={styles.primary} disabled={!!destination} onClick={() => save(next.href)}>
              {destination ? 'Saving preferences…' : 'Start recommended practice'} <ArrowRight size={17} />
            </button>
          </div>
        </>}
        {storageError && <p className={styles.error} role="alert">{storageError}</p>}
      </div>
    </section>
  );
}
