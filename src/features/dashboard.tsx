'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Clock3,
  CircleGauge,
  ClipboardCheck,
  Headphones,
  Keyboard,
  Languages,
  Mic,
  Play,
  Route,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { dictations } from '../lib/data';
import { type Attempt, useProgress } from '../lib/store';
import { courseUrl, type CourseLayoutId } from './typing/course-config';
import { typingLessons } from './typing/curriculum';
import { getDashboardLearnerState } from './dashboard-model';
import styles from './dashboard.module.css';

type PracticeMode = 'typing' | 'dictation';

type ResumableDraft = {
  href: string;
  mode: PracticeMode;
  title: string;
  elapsed: number;
};

type Recommendation = {
  action: string;
  detail: string;
  href: string;
  title: string;
  type: PracticeMode | 'mistakes';
};

function isPracticeMode(value: string): value is PracticeMode {
  return value === 'typing' || value === 'dictation';
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function attemptDateKey(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : dayKey(date);
}

function displayDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatPracticeMinutes(seconds: number) {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  if (safeSeconds < 60) return `${Math.floor(safeSeconds)} sec`;
  const minutes = safeSeconds / 60;
  if (minutes < 1) return `${Math.max(1, Math.round(minutes))} min`;
  const wholeMinutes = Math.floor(minutes);
  const remainingSeconds = Math.round(safeSeconds - wholeMinutes * 60);
  return remainingSeconds > 0
    ? `${wholeMinutes} min ${remainingSeconds} sec`
    : `${wholeMinutes} min`;
}

function sessionModeLabel(mode: Attempt['mode']) {
  switch (mode) {
    case 'typing':
      return 'Typing practice';
    case 'dictation':
      return 'Dictation';
    case 'exam':
      return 'Exam practice';
    case 'drill':
      return 'Word drill';
    default:
      return 'Practice';
  }
}

function findResumableDraft(validIds: Set<string>, titleForId: (id: string) => string | undefined) {
  let bestDraft: ResumableDraft | null = null;

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key?.startsWith('stenoflow:draft:')) continue;

    const parts = key.slice('stenoflow:draft:'.length);
    const idSeparator = parts.indexOf(':');
    const modeSeparator = parts.indexOf(':', idSeparator + 1);
    if (idSeparator < 1 || modeSeparator < 0) continue;

    const id = parts.slice(0, idSeparator);
    const mode = parts.slice(idSeparator + 1, modeSeparator);
    const initialText = parts.slice(modeSeparator + 1);
    if (initialText || !isPracticeMode(mode)) continue;
    if (id !== 'daily' && !validIds.has(id)) continue;

    const rawDraft = localStorage.getItem(key);
    if (!rawDraft) continue;

    let draft: { text?: unknown; elapsed?: unknown };
    try {
      draft = JSON.parse(rawDraft);
    } catch (error) {
      if (error instanceof SyntaxError) continue;
      throw error;
    }

    const text = typeof draft.text === 'string' ? draft.text : '';
    const elapsed = typeof draft.elapsed === 'number' && Number.isFinite(draft.elapsed)
      ? Math.max(0, draft.elapsed)
      : 0;
    if (!text.trim() && elapsed <= 0) continue;

    const practiceMode = mode;
    const params = new URLSearchParams({ mode: practiceMode });
    if (id !== 'daily') params.set('id', id);
    const candidate: ResumableDraft = {
      href: `/app/practice?${params.toString()}`,
      mode: practiceMode,
      title: titleForId(id) ?? (practiceMode === 'typing' ? 'Daily typing practice' : 'Daily dictation practice'),
      elapsed,
    };

    if (!bestDraft || candidate.elapsed > bestDraft.elapsed) bestDraft = candidate;
  }

  return bestDraft;
}

function DashboardMetric({
  label,
  value,
  detail,
  icon,
  theme,
  actionLabel,
  actionHref,
  className,
}: {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
  theme: 'blue' | 'teal' | 'indigo' | 'emerald';
  actionLabel?: string;
  actionHref?: string;
  className?: string;
}) {
  return (
    <article className={`dashboard-metric dashboard-metric-${theme} ${className ?? ''}`}>
      <div className="dashboard-metric-head">
        <span className="dashboard-metric-icon">{icon}</span>
        <span className="dashboard-metric-label">{label}</span>
      </div>
      <strong className="dashboard-metric-value">{value}</strong>
      <p>{detail}</p>
      {actionLabel && actionHref && (
        <Link className="dashboard-metric-action" href={actionHref}>
          {actionLabel} <ArrowRight size={14} aria-hidden="true" />
        </Link>
      )}
    </article>
  );
}

function practiceHref(id: string | undefined, mode: PracticeMode) {
  const params = new URLSearchParams({ mode });
  if (id) params.set('id', id);
  return `/app/practice?${params.toString()}`;
}

type WeekDayActivity = {
  key: string;
  label: string;
  fullLabel: string;
  active: boolean;
  isToday: boolean;
};

function DailyGoalTracker({
  dailyGoal,
  elapsedSeconds,
  className,
}: {
  dailyGoal: number | null;
  elapsedSeconds: number;
  className?: string;
}) {
  if (dailyGoal === null) {
    return (
      <Link className={`${styles.goalAction} ${className ?? ''}`} href="/app/profile">
        <span className={styles.goalActionIcon}><Target size={19} aria-hidden="true" /></span>
        <span className={styles.goalActionText}>
          <small>TODAY&apos;S PRACTICE</small>
          <strong>Set daily goal</strong>
        </span>
        <ArrowRight className={styles.goalActionArrow} size={16} aria-hidden="true" />
      </Link>
    );
  }

  const safeSeconds = Number.isFinite(elapsedSeconds) ? Math.max(0, elapsedSeconds) : 0;
  const percent = Math.min(100, (safeSeconds / (dailyGoal * 60)) * 100);
  const complete = safeSeconds >= dailyGoal * 60;
  const remainingSeconds = Math.max(0, dailyGoal * 60 - safeSeconds);

  return (
    <div className={`${styles.goalTracker} ${className ?? ''}`}>
      <div
        className={`${styles.goalRing} ${complete ? styles.goalRingComplete : ''}`}
        style={{
          background: `conic-gradient(${complete ? '#15803d' : '#0f766e'} ${percent}%, var(--border-default) 0)`,
        }}
        role="progressbar"
        aria-label="Today's practice goal"
        aria-valuemin={0}
        aria-valuemax={dailyGoal}
        aria-valuenow={Math.min(dailyGoal, safeSeconds / 60)}
        aria-valuetext={`${formatPracticeMinutes(safeSeconds)} of ${dailyGoal} minutes`}
      >
        <span>{complete ? <Check size={14} aria-hidden="true" /> : `${Math.round(percent)}%`}</span>
      </div>
      <span className={styles.goalText}>
        <span className={styles.goalLabel}>Today&apos;s practice</span>
        <strong className={styles.goalValue}>
          {formatPracticeMinutes(safeSeconds)} <small>/ {dailyGoal} min</small>
        </strong>
        <span className={styles.goalSuccess}>
          {complete ? 'Goal reached' : `${formatPracticeMinutes(remainingSeconds)} remaining`}
        </span>
      </span>
    </div>
  );
}

function WeeklyActivity({
  days,
  activeDays,
  elapsedSeconds,
}: {
  days: WeekDayActivity[];
  activeDays: number;
  elapsedSeconds: number;
}) {
  return (
    <section className={styles.weeklyCard} aria-label="Weekly practice activity">
      <div className={styles.weeklyHeading}>
        <div>
          <h2>This week</h2>
          <p>Practice days in the last 7 days</p>
        </div>
        <Link href="/app/analytics">History <ArrowRight size={13} aria-hidden="true" /></Link>
      </div>
      <div
        className={styles.weekDays}
        aria-label={`${activeDays} active days during the last 7 days`}
        role="list"
      >
        {days.map((day) => (
          <div
            className={`${styles.weekDay} ${day.isToday ? styles.weekDayToday : ''}`}
            aria-label={`${day.fullLabel}${day.active ? ', completed practice' : ', no completed practice'}`}
            role="listitem"
            key={day.key}
          >
            <span aria-hidden="true">{day.label}</span>
            <span
              className={[
                styles.weekMarker,
                day.active ? styles.weekMarkerActive : '',
                day.isToday ? styles.weekMarkerToday : '',
              ].join(' ')}
              aria-hidden="true"
            >
              {day.active && <Check size={13} />}
            </span>
          </div>
        ))}
      </div>
      <p className={styles.weeklySummary}>
        {activeDays === 0
          ? 'Your week starts with your next practice session.'
          : `${activeDays} active ${activeDays === 1 ? 'day' : 'days'} · ${formatPracticeMinutes(elapsedSeconds)} practiced`}
      </p>
    </section>
  );
}

function DailyConsistencyStrip({
  dailyGoal,
  elapsedSeconds,
  days,
  activeDays,
  elapsedThisWeek,
}: {
  dailyGoal: number | null;
  elapsedSeconds: number;
  days: WeekDayActivity[];
  activeDays: number;
  elapsedThisWeek: number;
}) {
  return (
    <section className={styles.dailyConsistency} aria-label="Daily goal and weekly consistency">
      <DailyGoalTracker dailyGoal={dailyGoal} elapsedSeconds={elapsedSeconds} />
      <WeeklyActivity days={days} activeDays={activeDays} elapsedSeconds={elapsedThisWeek} />
    </section>
  );
}

function PendingSetupChecklist({
  profileComplete,
  baselinePending,
  baselineHref,
  idPrefix,
}: {
  profileComplete: boolean;
  baselinePending: boolean;
  baselineHref: string;
  idPrefix: string;
}) {
  if (profileComplete && !baselinePending) return null;

  return (
    <section className={styles.setupChecklist} aria-labelledby={`${idPrefix}-setup-title`}>
      <div className={styles.setupHeading}>
        <h2 id={`${idPrefix}-setup-title`}>Your setup</h2>
        <p>These steps are optional. Start practice whenever you&apos;re ready.</p>
      </div>
      <ul className={styles.setupList}>
        {!profileComplete && (
          <li className={styles.setupItem}>
            <Target size={16} aria-hidden="true" />
            <span>Save your practice preferences</span>
            <Link href="/app/profile">Set preferences <ArrowRight size={13} aria-hidden="true" /></Link>
          </li>
        )}
        {baselinePending && (
          <li className={styles.setupItem}>
            <Keyboard size={16} aria-hidden="true" />
            <span>Complete a typing baseline</span>
            <Link href={baselineHref}>Start check <ArrowRight size={13} aria-hidden="true" /></Link>
          </li>
        )}
      </ul>
    </section>
  );
}

function PracticeModeCards({
  typingHref,
  dictationHref,
}: {
  typingHref: string;
  dictationHref: string;
}) {
  return (
    <section className={`dashboard-section ${styles.practiceModes}`} aria-labelledby="dashboard-quick-title">
      <div className="dashboard-section-heading">
        <div>
          <h2 id="dashboard-quick-title">Choose a practice mode</h2>
          <p>Start any session without completing optional setup.</p>
        </div>
      </div>
      <div className="dashboard-quick-grid">
        <Link className="dashboard-quick-card dashboard-quick-blue" href={typingHref}>
          <svg className="dashboard-card-visual dashboard-keyboard-visual" viewBox="0 0 92 64" aria-hidden="true">
            <rect x="8" y="12" width="76" height="42" rx="8" fill="currentColor" opacity=".11"/>
            <rect x="12" y="8" width="76" height="42" rx="8" fill="white" stroke="currentColor" strokeWidth="1.5"/>
            {[18, 31, 44, 57, 70].map((x, index) => (
              <rect key={x} x={x} y={18 + (index % 2) * 3} width="9" height="9" rx="2" fill="currentColor" opacity={index === 2 ? ".75" : ".28"}/>
            ))}
            {[18, 31, 44, 57].map((x, index) => (
              <rect key={`lower-${x}`} x={x} y="31" width="9" height="9" rx="2" fill="currentColor" opacity={index === 1 ? ".75" : ".22"}/>
            ))}
            <rect x="31" y="42" width="38" height="5" rx="2.5" fill="currentColor" opacity=".24"/>
          </svg>
          <div className="dashboard-quick-copy">
            <strong>Typing practice</strong>
            <small>Build control with guided lessons.</small>
          </div>
          <span className="dashboard-card-action">Start typing <ArrowRight size={16} aria-hidden="true" /></span>
        </Link>
        <Link className="dashboard-quick-card dashboard-quick-teal" href={dictationHref}>
          <svg className="dashboard-card-visual dashboard-wave-visual" viewBox="0 0 92 64" aria-hidden="true">
            <path d="M25 31c0-10 7-18 21-18s21 8 21 18" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
            <rect x="20" y="27" width="11" height="20" rx="5.5" fill="currentColor" opacity=".8"/>
            <rect x="61" y="27" width="11" height="20" rx="5.5" fill="currentColor" opacity=".8"/>
            <path d="M43 43v7m-7 0h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <path d="M34 34v-7m8 12V23m8 15V25m8 10v-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".55"/>
          </svg>
          <div className="dashboard-quick-copy">
            <strong>Dictation practice</strong>
            <small>Listen, transcribe and review.</small>
          </div>
          <span className="dashboard-card-action">Start listening <ArrowRight size={16} aria-hidden="true" /></span>
        </Link>
        <Link className="dashboard-quick-card dashboard-quick-indigo" href="/app/exams">
          <svg className="dashboard-card-visual dashboard-exam-visual" viewBox="0 0 92 64" aria-hidden="true">
            <rect x="18" y="8" width="50" height="48" rx="5" fill="white" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M31 20h24M31 28h24M31 36h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".55"/>
            <rect x="25" y="25" width="5" height="5" rx="1" fill="currentColor" opacity=".55"/>
            <rect x="25" y="33" width="5" height="5" rx="1" fill="currentColor" opacity=".55"/>
            <circle cx="69" cy="45" r="15" fill="white" stroke="currentColor" strokeWidth="1.5"/>
            <circle cx="69" cy="45" r="11" fill="currentColor" opacity=".08"/>
            <path d="M69 45V38m0 7 6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <div className="dashboard-quick-copy">
            <strong>Exam practice</strong>
            <small>Explore available exam-style sessions.</small>
          </div>
          <span className="dashboard-card-action">Explore mocks <ArrowRight size={16} aria-hidden="true" /></span>
        </Link>
      </div>
    </section>
  );
}

function SkillProgressEmpty({
  idPrefix,
  baselineHref,
}: {
  idPrefix: string;
  baselineHref: string;
}) {
  return (
    <section className={styles.progressEmpty} aria-labelledby={`${idPrefix}-progress-empty-title`}>
      <div className={styles.progressIllustration} aria-hidden="true">
        <TrendingUp size={26} />
        <span />
        <span />
      </div>
      <div className={styles.progressEmptyCopy}>
        <h2 id={`${idPrefix}-progress-empty-title`}>Your progress begins with practice</h2>
        <p>Measured speed and accuracy appear after completed attempts. No sample scores are shown here.</p>
      </div>
      <Link href={baselineHref}>
        Start a typing session <ArrowRight size={15} aria-hidden="true" />
      </Link>
    </section>
  );
}

function ExamGoalWidget({
  targetExam,
  language,
  latestExam,
  idPrefix,
}: {
  targetExam: string;
  language: string;
  latestExam?: Attempt;
  idPrefix: string;
}) {
  const hasGoal = targetExam.length > 0;
  const improvementGoal = targetExam.toLowerCase() === 'personal improvement';

  return (
    <section className={`${styles.featurePanel} ${styles.featurePanelExam}`} aria-labelledby={`${idPrefix}-exam-goal-title`}>
      <div>
        <h2 id={`${idPrefix}-exam-goal-title`}>{improvementGoal ? 'Your practice goal' : 'Exam preparation'}</h2>
        <p>
          {hasGoal
            ? `${targetExam} · ${language}`
            : 'Choose an examination or a personal-improvement goal when it suits you.'}
        </p>
      </div>
      {latestExam && (
        <p>
          Latest exam practice: {latestExam.netWpm.toFixed(1)} net WPM · {latestExam.accuracy.toFixed(1)}% accuracy.
        </p>
      )}
      <div className={styles.examActions}>
        <Link href="/app/exams"><ClipboardCheck size={15} aria-hidden="true" /> Explore exam practice</Link>
        <Link href="/app/profile"><Target size={15} aria-hidden="true" /> {hasGoal ? 'Edit goal' : 'Choose a goal'}</Link>
      </div>
      {hasGoal && !improvementGoal && (
        <p>Practice indicators reflect saved sessions; they do not predict official exam results.</p>
      )}
    </section>
  );
}

function StudyToolkit({ idPrefix }: { idPrefix: string }) {
  return (
    <section className={styles.toolkit} aria-labelledby={`${idPrefix}-toolkit-title`}>
      <div className={styles.featureHeading}>
        <div>
          <h2 id={`${idPrefix}-toolkit-title`}>Study toolkit</h2>
          <p>Quick routes to the rest of your preparation workspace.</p>
        </div>
      </div>
      <div className={styles.toolkitGrid}>
        <Link className={styles.toolkitLink} href="/app/resources"><BookOpen size={17} aria-hidden="true" /> Study materials</Link>
        <Link className={styles.toolkitLink} href="/app/folders"><BookOpen size={17} aria-hidden="true" /> Saved dictations</Link>
        <Link className={styles.toolkitLink} href="/app/study-plan"><CalendarDays size={17} aria-hidden="true" /> Study plan</Link>
        <Link className={styles.toolkitLink} href="/app/analytics"><TrendingUp size={17} aria-hidden="true" /> Practice history</Link>
      </div>
    </section>
  );
}

function DashboardClosingLinks() {
  return (
    <div className={styles.closingRow}>
      <Link className={styles.achievementLink} href="/app/achievements">
        <Sparkles size={18} aria-hidden="true" />
        <span>
          <strong>Achievement milestones</strong>
          <small>View milestones based on your real practice.</small>
        </span>
        <ArrowRight size={15} aria-hidden="true" />
      </Link>
      <div className={styles.practiceTip}>
        <Target size={18} aria-hidden="true" />
        <span>
          <strong>Practice tip</strong>
          <small>Build accuracy first; add speed when your keystrokes stay controlled.</small>
        </span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { state, ready, storageError } = useProgress();
  const [resumeDraft, setResumeDraft] = useState<ResumableDraft | null>(null);
  const [draftWarning, setDraftWarning] = useState('');
  const attempts = state.attempts;

  useEffect(() => {
    if (!ready) return;

    try {
      const availableDictations = [...dictations, ...state.customDictations];
      const validIds = new Set(availableDictations.map((item) => item.id));
      setResumeDraft(
        findResumableDraft(
          validIds,
          (id) => availableDictations.find((item) => item.id === id)?.title,
        ),
      );
      setDraftWarning('');
    } catch {
      setResumeDraft(null);
      setDraftWarning('A saved practice could not be checked. Start a new session or explore practice instead.');
    }
  }, [ready, state.customDictations]);

  if (!ready) {
    return (
      <div className="dashboard-page" aria-busy="true">
        <p className="dashboard-loading">Loading your saved practice...</p>
      </div>
    );
  }

  const profile = state.profile;
  const allDictations = [...dictations, ...state.customDictations];
  const hasMeaningfulActivity = attempts.length > 0 || state.lessonIds.length > 0;
  const learnerState = getDashboardLearnerState(profile.onboarded, hasMeaningfulActivity);
  const newLearner = learnerState === 'new';
  const typingAttempts = attempts.filter((attempt) => attempt.mode === 'typing');
  const dictationAttempts = attempts.filter((attempt) => attempt.mode === 'dictation');
  const examAttempts = attempts.filter((attempt) => attempt.mode === 'exam');
  const drillAttempts = attempts.filter((attempt) => attempt.mode === 'drill');
  const latestTyping = typingAttempts[0];
  const latestDictation = dictationAttempts[0];
  const latestExam = examAttempts[0];
  const latestDrill = drillAttempts[0];
  const performanceCategoryCount = [
    latestTyping,
    latestDictation,
    latestExam,
    latestDrill,
  ].filter(Boolean).length;

  const mostRecentKnownDictation = attempts
    .map((attempt) => allDictations.find((item) => item.id === attempt.dictationId))
    .find((item) => item !== undefined);
  const preferredLanguage = profile.onboarded
    ? profile.language
    : mostRecentKnownDictation?.language ?? 'English';
  const lessonFromHistory = typingAttempts
    .map((attempt) => typingLessons.find((lesson) => lesson.id === attempt.dictationId))
    .find((lesson) => lesson !== undefined);
  const lessonFromProgress = typingLessons.find((lesson) => state.lessonIds.includes(lesson.id));
  const layoutId: CourseLayoutId = lessonFromHistory?.layoutId
    ?? lessonFromProgress?.layoutId
    ?? (preferredLanguage === 'Hindi' ? 'hi_inscript' : 'en_qwerty');
  const layoutLessons = typingLessons.filter((lesson) => lesson.layoutId === layoutId);
  const nextLesson = layoutLessons.find((lesson) => !state.lessonIds.includes(lesson.id));
  const nextLessonHref = nextLesson
    ? courseUrl(layoutId, nextLesson.id)
    : courseUrl(layoutId);

  const targetExam = profile.onboarded ? profile.targetExam.trim() : '';
  const partiallyConfigured = !profile.onboarded && (
    profile.targetExam !== 'SSC Stenographer'
    || profile.language !== 'English'
    || profile.dailyMinutes !== 20
    || profile.currentWpm > 0
  );
  const matchingExamDictation = targetExam
    ? allDictations.find(
        (item) =>
          item.language === preferredLanguage
          && item.category.toLowerCase().includes(targetExam.toLowerCase()),
      )
    : undefined;
  const lastDictationId = dictationAttempts[0]?.dictationId;
  const recommendedDictation = matchingExamDictation
    ?? allDictations.find((item) => item.language === preferredLanguage && item.id !== lastDictationId)
    ?? allDictations.find((item) => item.language === preferredLanguage)
    ?? allDictations[0];
  const dictationHref = practiceHref(recommendedDictation?.id, 'dictation');
  const reviewEligibleAttempt = attempts.slice(0, 3).find((attempt) =>
    attempt.mistakes.length > 0
    && attempt.typedText.trim().length > 0
    && attempt.typedText.trim().split(/\s+/).filter(Boolean).length > 0
  );

  let recommendation: Recommendation;
  if (reviewEligibleAttempt) {
    recommendation = {
      action: 'Review mistakes',
      detail: `Review the recorded mistakes from your recent ${sessionModeLabel(reviewEligibleAttempt.mode).toLowerCase()} session.`,
      href: '/app/mistakes',
      title: 'Review a recent session',
      type: 'mistakes',
    };
  } else if (typingAttempts.length === 0) {
    recommendation = {
      action: 'Start a typing lesson',
      detail: 'Your history has no completed typing lessons yet. Begin one to establish a typing baseline.',
      href: nextLessonHref,
      title: nextLesson ? `Start ${nextLesson.title}` : 'Explore typing lessons',
      type: 'typing',
    };
  } else if (dictationAttempts.length === 0) {
    recommendation = {
      action: 'Start a dictation',
      detail: 'You have typing history but no completed dictations yet. Try a short transcription session.',
      href: dictationHref,
      title: recommendedDictation?.title ?? 'Choose a dictation',
      type: 'dictation',
    };
  } else {
    const latestRelevantAttempt = attempts.find(
      (attempt) => attempt.mode === 'typing' || attempt.mode === 'dictation',
    );
    const recommendTyping = latestRelevantAttempt?.mode === 'dictation';
    recommendation = recommendTyping
      ? {
          action: 'Continue typing practice',
          detail: nextLesson
            ? 'Alternate your recent dictation practice with a guided typing lesson.'
            : 'Alternate your recent dictation practice with a focused typing session.',
          href: nextLessonHref,
          title: nextLesson ? `Continue with ${nextLesson.title}` : 'Practice typing',
          type: 'typing',
        }
      : {
          action: 'Start a dictation',
          detail: 'Alternate your recent typing practice with a dictation session.',
          href: dictationHref,
          title: recommendedDictation?.title ?? 'Choose a dictation',
          type: 'dictation',
        };
  }

  const todayKey = dayKey(new Date());
  const todaysSeconds = attempts
    .filter((attempt) => attemptDateKey(attempt.createdAt) === todayKey)
    .reduce(
    (total, attempt) => total + (Number.isFinite(attempt.elapsedSeconds) ? Math.max(0, attempt.elapsedSeconds) : 0),
    0,
  );
  const dailyGoal = profile.onboarded && Number.isFinite(profile.dailyMinutes)
    ? Math.max(1, profile.dailyMinutes)
    : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekDays = Array.from({ length: 7 }, (_, index): WeekDayActivity => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const key = dayKey(date);
    return {
      key,
      label: date.toLocaleDateString(undefined, { weekday: 'narrow' }),
      fullLabel: date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }),
      active: false,
      isToday: key === todayKey,
    };
  });
  const activityKeys = new Set(
    attempts
      .map((attempt) => attemptDateKey(attempt.createdAt))
      .filter((key): key is string => key !== null),
  );
  const weekKeySet = new Set(weekDays.map((day) => day.key));
  const weeklyActivity = weekDays.map((day) => ({ ...day, active: activityKeys.has(day.key) }));
  const activeDays = weeklyActivity.filter((day) => day.active).length;
  const weeklySeconds = attempts.reduce((total, attempt) => {
    const key = attemptDateKey(attempt.createdAt);
    return key && weekKeySet.has(key) && Number.isFinite(attempt.elapsedSeconds)
      ? total + Math.max(0, attempt.elapsedSeconds)
      : total;
  }, 0);

  const recentAttempts = attempts.slice(0, 3);
  const setupBaselineHref = practiceHref('daily-practice', 'typing');
  const setupDictation = allDictations.find((item) => item.language === preferredLanguage) ?? allDictations[0];
  const savedName = profile.onboarded && profile.name.trim() !== '' && profile.name.trim() !== 'Learner'
    ? profile.name.trim()
    : '';
  const welcomeTitle = newLearner
    ? 'Your preparation starts here'
    : savedName
      ? `Welcome back, ${savedName}`
      : hasMeaningfulActivity
        ? 'Welcome back'
        : 'Your first baseline is ready';
  const planContext = profile.onboarded
    ? `${targetExam || 'Personal practice'}${targetExam.toLowerCase() === 'personal improvement' ? '' : ' preparation'} · ${preferredLanguage}`
    : 'Your saved practice history is shaping your next step.';
  const primaryActionHref = resumeDraft?.href ?? recommendation.href;
  const suggestedTasks = [
    {
      href: nextLessonHref,
      title: nextLesson ? `Next typing lesson: ${nextLesson.title}` : 'Explore typing courses',
      detail: nextLesson ? 'Continue with the next lesson in your current layout.' : 'Choose a lesson in your selected keyboard layout.',
      type: 'typing' as const,
    },
    {
      href: dictationHref,
      title: recommendedDictation?.title ?? 'Choose a dictation',
      detail: `${preferredLanguage} transcription practice.`,
      type: 'dictation' as const,
    },
    reviewEligibleAttempt
      ? {
          href: '/app/mistakes',
          title: 'Review recorded mistakes',
          detail: 'Revisit words already flagged in completed sessions.',
          type: 'mistakes' as const,
        }
      : {
          href: '/app/exams',
          title: 'Explore an exam-style session',
          detail: 'See the available mock practice options.',
          type: 'exam' as const,
        },
  ].filter((task) => task.href !== primaryActionHref).slice(0, 3);

  return (
    <div
      className={`dashboard-page ${styles.dashboardPage} ${newLearner ? 'dashboard-new-learner' : 'dashboard-returning'}`}
      data-dashboard-state={learnerState}
    >
      {storageError && <p className="dashboard-alert" role="status">{storageError}</p>}
      {draftWarning && <p className="dashboard-alert" role="status">{draftWarning}</p>}

      <div className={`dashboard-mobile-layout ${styles.mobileDashboard}`}>
        <header className={`mobile-dashboard-heading ${styles.mobileHeading}`}>
          <div className={styles.mobileHeadingCopy}>
            <span>STENOFLOW WORKSPACE</span>
            <h1>{welcomeTitle}</h1>
            <p>{newLearner ? 'One focused session at a time.' : planContext}</p>
          </div>
          <DailyGoalTracker dailyGoal={dailyGoal} elapsedSeconds={todaysSeconds} className={styles.mobileGoal} />
        </header>

        <section className="mobile-dashboard-focus" aria-labelledby="mobile-dashboard-focus-title">
          <div className="mobile-dashboard-focus-meta">
            <span>{resumeDraft ? 'SAVED PRACTICE' : newLearner ? 'LET\'S GET STARTED' : 'YOUR NEXT STEP'}</span>
            <span aria-hidden="true">{newLearner ? '01' : 'TODAY'}</span>
          </div>
          <h2 id="mobile-dashboard-focus-title">
            {newLearner
              ? partiallyConfigured
                ? 'Complete your preparation setup'
                : 'Personalise your preparation'
              : resumeDraft
                ? `Resume ${resumeDraft.title}`
                : recommendation.title}
          </h2>
          <p>
            {newLearner
              ? 'Choose your target exam, preferred language and daily goal, then discover your starting point with a short typing assessment.'
              : resumeDraft
                ? 'Your saved practice is available on this device.'
                : recommendation.detail}
          </p>
          <Link className="mobile-dashboard-focus-action" href={newLearner ? '/app/onboarding' : primaryActionHref}>
            {newLearner
              ? partiallyConfigured
                ? 'Continue guided setup'
                : 'Start guided setup'
              : resumeDraft
                ? 'Resume saved practice'
                : recommendation.action}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          {newLearner && (
            <Link className="mobile-dashboard-focus-secondary" href="/app/practice">
              Explore practice instead
            </Link>
          )}
        </section>

        {!newLearner && (
          <PendingSetupChecklist
            profileComplete={profile.onboarded}
            baselinePending={typingAttempts.length === 0}
            baselineHref={setupBaselineHref}
            idPrefix="mobile"
          />
        )}

        <section className={`mobile-dashboard-section ${styles.mobileQuickActions}`} aria-labelledby="mobile-dashboard-actions-title">
          <div className="mobile-dashboard-section-heading">
            <h2 id="mobile-dashboard-actions-title">Choose a practice mode</h2>
            <Link href="/app/library">All practice <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          <div className="mobile-dashboard-actions">
            <Link href="/app/typing" aria-label="Start typing practice">
              <span className="mobile-dashboard-action-icon action-typing"><Keyboard size={18} aria-hidden="true" /></span>
              <strong>Typing</strong>
              <small>Build speed</small>
            </Link>
            <Link href={dictationHref} aria-label="Start dictation practice">
              <span className="mobile-dashboard-action-icon action-listen"><Headphones size={18} aria-hidden="true" /></span>
              <strong>Dictation</strong>
              <small>Listen and transcribe</small>
            </Link>
            <Link href="/app/exams" aria-label="Open exam practice">
              <span className="mobile-dashboard-action-icon action-plan"><ClipboardCheck size={18} aria-hidden="true" /></span>
              <strong>Exams</strong>
              <small>Explore mocks</small>
            </Link>
          </div>
        </section>

        <WeeklyActivity days={weeklyActivity} activeDays={activeDays} elapsedSeconds={weeklySeconds} />

        <section className={styles.mobileSection} aria-labelledby="mobile-dashboard-skills-title">
          <div className={styles.mobileSectionHeading}>
            <h2 id="mobile-dashboard-skills-title">Skill progress</h2>
            <Link href="/app/analytics">History <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          {attempts.length === 0 ? (
            <SkillProgressEmpty idPrefix="mobile" baselineHref={setupBaselineHref} />
          ) : (
            <div className={styles.mobileSkillGrid}>
              {latestTyping && (
                <Link className={styles.mobileSkillLink} href={nextLessonHref}>
                  <span>Typing speed</span>
                  <strong>{latestTyping.netWpm.toFixed(1)} net WPM</strong>
                  <small>{latestTyping.accuracy.toFixed(1)}% accuracy · {displayDate(latestTyping.createdAt)}</small>
                </Link>
              )}
              {latestDictation && (
                <Link className={styles.mobileSkillLink} href={dictationHref}>
                  <span>Dictation transcription</span>
                  <strong>{latestDictation.netWpm.toFixed(1)} net WPM</strong>
                  <small>{latestDictation.accuracy.toFixed(1)}% accuracy · {displayDate(latestDictation.createdAt)}</small>
                </Link>
              )}
              {latestExam && (
                <Link className={styles.mobileSkillLink} href="/app/exams">
                  <span>Exam practice</span>
                  <strong>{latestExam.netWpm.toFixed(1)} net WPM</strong>
                  <small>{latestExam.accuracy.toFixed(1)}% accuracy · {displayDate(latestExam.createdAt)}</small>
                </Link>
              )}
            </div>
          )}
          {attempts.length > 0 && (
            <div className={styles.performanceHistoryLink}>
              <Link href="/app/analytics">
                View recent sessions and practice history <ArrowRight size={15} aria-hidden="true" />
              </Link>
              {reviewEligibleAttempt && (
                <Link href="/app/mistakes">
                  Review recorded mistakes <ArrowRight size={15} aria-hidden="true" />
                </Link>
              )}
            </div>
          )}
        </section>

        {suggestedTasks.length > 0 && (
          <section className={styles.mobileSection} aria-labelledby="mobile-dashboard-tasks-title">
            <div className={styles.mobileSectionHeading}>
              <h2 id="mobile-dashboard-tasks-title">Recommended next</h2>
              <Link href="/app/study-plan">Study plan <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            <div className={styles.mobileTaskList}>
              {suggestedTasks.map((task) => {
                const TaskIcon = task.type === 'typing'
                  ? Keyboard
                  : task.type === 'dictation'
                    ? Headphones
                    : task.type === 'mistakes'
                      ? BookOpen
                      : ClipboardCheck;
                return (
                  <Link className={styles.taskLink} href={task.href} key={task.title}>
                    <TaskIcon size={17} aria-hidden="true" />
                    <span><strong>{task.title}</strong><small>{task.detail}</small></span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {attempts.length > 0 && (
          <section className="mobile-dashboard-section" aria-labelledby="mobile-dashboard-recent-title">
            <div className="mobile-dashboard-section-heading">
              <h2 id="mobile-dashboard-recent-title">Recent activity</h2>
              <Link href="/app/analytics">History <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            <div className="mobile-dashboard-recent-list">
              {recentAttempts.map((attempt) => {
                const source = allDictations.find((item) => item.id === attempt.dictationId);
                const courseLesson = typingLessons.find((lesson) => lesson.id === attempt.dictationId);
                const ActivityIcon = attempt.mode === 'dictation'
                  ? Mic
                  : attempt.mode === 'exam'
                    ? ClipboardCheck
                    : attempt.mode === 'drill'
                      ? Zap
                      : Keyboard;
                const reviewHref = attempt.mistakes.length > 0
                  ? '/app/mistakes'
                  : attempt.mode === 'exam'
                    ? '/app/exams'
                    : attempt.mode === 'typing' || attempt.mode === 'dictation'
                      ? courseLesson
                        ? courseUrl(courseLesson.layoutId, courseLesson.id)
                        : source
                          ? practiceHref(source.id, attempt.mode)
                          : null
                      : null;

                return (
                  <article className="mobile-dashboard-recent-item" key={attempt.id}>
                    <span className="mobile-dashboard-recent-icon"><ActivityIcon size={17} aria-hidden="true" /></span>
                    <span>
                      <strong>{attempt.title || source?.title || sessionModeLabel(attempt.mode)}</strong>
                      <small>{sessionModeLabel(attempt.mode)} · {displayDate(attempt.createdAt)}</small>
                      {reviewHref && <Link href={reviewHref}>{attempt.mistakes.length > 0 ? 'Review' : 'Practice again'}</Link>}
                    </span>
                    <strong className="mobile-dashboard-recent-score">
                      {attempt.netWpm.toFixed(1)} net WPM
                      <small>{attempt.accuracy.toFixed(1)}% accuracy</small>
                    </strong>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <StudyToolkit idPrefix="mobile" />
        <DashboardClosingLinks />
      </div>

      <div className="dashboard-desktop-layout">
      <header className={`page-heading dashboard-heading ${styles.desktopHeader}`}>
        <div>
          <h1>{welcomeTitle}</h1>
          <p>{newLearner ? 'Choose a session that fits today.' : planContext}</p>
        </div>
      </header>

      {newLearner ? (
        <>
          <div className={styles.focusRow}>
          <section className="dashboard-primary" aria-labelledby="dashboard-start-title">
            <div className="dashboard-primary-copy">
              <span className="dashboard-eyebrow">{resumeDraft ? 'SAVED PRACTICE' : 'LET\'S GET STARTED'}</span>
              <h2 id="dashboard-start-title">
                {resumeDraft
                  ? 'Pick up where you left off.'
                  : partiallyConfigured
                    ? 'Complete your preparation setup'
                    : 'Personalise your preparation'}
              </h2>
              <p>
                {resumeDraft
                  ? `${resumeDraft.title} is saved on this device. Continue when you're ready.`
                  : 'Choose your target exam, preferred language and daily goal, then discover your starting point with a short typing assessment.'}
              </p>
              <div className="dashboard-primary-actions">
                <Link
                  className="btn dashboard-primary-button"
                  href={resumeDraft?.href ?? '/app/onboarding'}
                >
                  <Target size={17} aria-hidden="true" />
                  {resumeDraft
                    ? 'Resume saved practice'
                    : partiallyConfigured
                      ? 'Continue guided setup'
                      : 'Start guided setup'}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                {resumeDraft ? (
                  <Link className="dashboard-secondary-link" href={setupBaselineHref}>
                    Start a fresh baseline
                  </Link>
                ) : (
                  <Link className="dashboard-secondary-link" href="/app/practice">
                    Explore practice instead
                  </Link>
                )}
              </div>
            </div>
            <div className="dashboard-primary-context" aria-label="Preparation setup">
              <span><Target size={17} aria-hidden="true" />{profile.onboarded ? profile.targetExam : 'Choose your exam'}</span>
              <span><Languages size={17} aria-hidden="true" />{profile.onboarded ? `${profile.language} practice` : 'Choose language and layout'}</span>
              <span><CircleGauge size={17} aria-hidden="true" />A short starting check</span>
            </div>
          </section>
          </div>
          <DailyConsistencyStrip
            dailyGoal={dailyGoal}
            elapsedSeconds={todaysSeconds}
            days={weeklyActivity}
            activeDays={activeDays}
            elapsedThisWeek={weeklySeconds}
          />

          <PracticeModeCards
            typingHref={setupBaselineHref}
            dictationHref={practiceHref(setupDictation?.id, 'dictation')}
          />

          <section className="dashboard-section" aria-labelledby="dashboard-discover-skills-title">
            <div className="dashboard-section-heading">
              <div>
                <h2 id="dashboard-discover-skills-title">Skill progress</h2>
                <p>Each practice type builds its own measured history.</p>
              </div>
            </div>
            <SkillProgressEmpty idPrefix="desktop-new" baselineHref={setupBaselineHref} />
          </section>

          <section className="dashboard-section" aria-labelledby="dashboard-new-tasks-title">
            <div className="dashboard-section-heading">
              <div>
                <h2 id="dashboard-new-tasks-title">Recommended next</h2>
                <p>Choose a useful next step, or start a different practice mode above.</p>
              </div>
            </div>
            <div className={`${styles.recommendationGrid} ${
              suggestedTasks.length === 1
                ? styles.recommendationOne
                : suggestedTasks.length === 2
                  ? styles.recommendationTwo
                  : styles.recommendationThree
            }`}>
              {suggestedTasks.map((task) => {
                const TaskIcon = task.type === 'typing'
                  ? Keyboard
                  : task.type === 'dictation'
                    ? Headphones
                    : task.type === 'mistakes'
                      ? BookOpen
                      : ClipboardCheck;
                return (
                  <Link className="dashboard-path-card" href={task.href} key={task.title}>
                    <TaskIcon size={19} aria-hidden="true" />
                    <span><strong>{task.title}</strong><small>{task.detail}</small></span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </section>
        </>
      ) : (
        <>
          <div className={styles.focusRow}>
          <section className="dashboard-primary" aria-labelledby="dashboard-recommendation-title">
            <div className="dashboard-primary-copy">
              <span className="dashboard-eyebrow">
                {resumeDraft ? 'SAVED PRACTICE' : recommendation.type === 'mistakes' ? 'REVIEW TODAY' : 'YOUR NEXT PRACTICE'}
              </span>
              <h2 id="dashboard-recommendation-title">
                {resumeDraft ? `Resume ${resumeDraft.title}` : recommendation.title}
              </h2>
              <p>
                {resumeDraft
                  ? `${resumeDraft.mode === 'typing' ? 'Typing' : 'Dictation'} practice with saved work is available on this device. ${recommendation.title} can be your next session afterward.`
                  : recommendation.detail}
              </p>
              <div className="dashboard-primary-actions">
                <Link className="btn dashboard-primary-button" href={resumeDraft?.href ?? recommendation.href}>
                  {resumeDraft ? <Play size={17} aria-hidden="true" /> : recommendation.type === 'mistakes' ? <BookOpen size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
                  {resumeDraft ? 'Resume saved practice' : recommendation.action}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                {resumeDraft && (
                  <Link className="dashboard-secondary-link" href={recommendation.href}>
                    Next: {recommendation.action.toLowerCase()}
                  </Link>
                )}
                {profile.onboarded && (
                  <Link className="dashboard-secondary-link" href="/app/onboarding">
                    Edit preparation
                  </Link>
                )}
              </div>
            </div>
            <div className="dashboard-recommendation-visual" aria-hidden="true">
              {recommendation.type === 'mistakes' ? <BookOpen size={42} /> : recommendation.type === 'dictation' ? <Mic size={42} /> : <Keyboard size={42} />}
              <span><Route size={16} /> Next step</span>
            </div>
          </section>
          </div>
          <DailyConsistencyStrip
            dailyGoal={dailyGoal}
            elapsedSeconds={todaysSeconds}
            days={weeklyActivity}
            activeDays={activeDays}
            elapsedThisWeek={weeklySeconds}
          />

          <PendingSetupChecklist
            profileComplete={profile.onboarded}
            baselinePending={typingAttempts.length === 0}
            baselineHref={setupBaselineHref}
            idPrefix="desktop-returning"
          />
          <PracticeModeCards
            typingHref={nextLessonHref}
            dictationHref={dictationHref}
          />

          <section className="dashboard-section" aria-labelledby="dashboard-performance-title">
            <div className="dashboard-section-heading">
              <div>
                <h2 id="dashboard-performance-title">Performance &amp; activity</h2>
                <p>Measured results and recent sessions.</p>
              </div>
            </div>
            {attempts.length === 0 ? (
              <SkillProgressEmpty idPrefix="desktop-returning" baselineHref={setupBaselineHref} />
            ) : (
              <div className={`${styles.performanceGrid} ${
                performanceCategoryCount === 1
                  ? styles.performanceSingle
                  : performanceCategoryCount === 2
                    ? styles.performanceTwo
                    : styles.performanceThree
              }`}>
                {latestTyping && (
                  <DashboardMetric label="Typing speed" icon={<Keyboard size={18} aria-hidden="true" />} theme="blue"
                    value={`${latestTyping.netWpm.toFixed(1)} net WPM`}
                    detail={`${latestTyping.accuracy.toFixed(1)}% accuracy · ${displayDate(latestTyping.createdAt)}`}
                    actionLabel="Practice typing" actionHref={nextLessonHref}
                    className={performanceCategoryCount === 1 ? styles.performanceHorizontal : undefined} />
                )}
                {latestDictation && (
                  <DashboardMetric label="Dictation transcription" icon={<Mic size={18} aria-hidden="true" />} theme="teal"
                    value={`${latestDictation.netWpm.toFixed(1)} net WPM`}
                    detail={`${latestDictation.accuracy.toFixed(1)}% accuracy · ${displayDate(latestDictation.createdAt)} · transcription pace`}
                    actionLabel="Practice dictation" actionHref={dictationHref}
                    className={performanceCategoryCount === 1 ? styles.performanceHorizontal : undefined} />
                )}
                {latestExam && (
                  <DashboardMetric label="Exam practice" icon={<ClipboardCheck size={18} aria-hidden="true" />} theme="indigo"
                    value={`${latestExam.netWpm.toFixed(1)} net WPM`}
                    detail={`${latestExam.accuracy.toFixed(1)}% accuracy · ${displayDate(latestExam.createdAt)}`}
                    actionLabel="Explore mocks" actionHref="/app/exams"
                    className={performanceCategoryCount === 1 ? styles.performanceHorizontal : undefined} />
                )}
                {latestDrill && (
                  <DashboardMetric label="Word drill" icon={<Zap size={18} aria-hidden="true" />} theme="emerald"
                    value={`${latestDrill.netWpm.toFixed(1)} net WPM`}
                    detail={`${latestDrill.accuracy.toFixed(1)}% accuracy · ${displayDate(latestDrill.createdAt)}`}
                    className={performanceCategoryCount === 1 ? styles.performanceHorizontal : undefined} />
                )}
              </div>
            )}
          </section>

          <section className="dashboard-section" aria-labelledby="dashboard-path-title">
            <div className="dashboard-section-heading">
              <div>
                <h2 id="dashboard-path-title">Today&apos;s recommended tasks</h2>
                <p>Suggested from your saved lesson progress and practice history.</p>
              </div>
            </div>
            <div className={`${styles.recommendationGrid} ${
              suggestedTasks.length === 1
                ? styles.recommendationOne
                : suggestedTasks.length === 2
                  ? styles.recommendationTwo
                  : styles.recommendationThree
            }`}>
              {suggestedTasks.map((task) => {
                const TaskIcon = task.type === 'typing'
                  ? Keyboard
                  : task.type === 'dictation'
                    ? Headphones
                    : task.type === 'mistakes'
                      ? BookOpen
                      : ClipboardCheck;
                return (
                  <Link className="dashboard-path-card" href={task.href} key={task.title}>
                    <TaskIcon size={19} aria-hidden="true" />
                    <span><strong>{task.title}</strong><small>{task.detail}</small></span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </section>

        </>
      )}
      <StudyToolkit idPrefix="desktop" />
      <DashboardClosingLinks />
      </div>
    </div>
  );
}
