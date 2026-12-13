'use client';

import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { Activity, ArrowRight, CalendarDays, ChartNoAxesCombined, Clock3, GraduationCap, Headphones, History, Keyboard, Target } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useProgress, type Attempt } from '@/lib/store';
import { courseLayouts, courseUrl, type CourseLayoutId } from './typing/course-config';
import { typingLessons } from './typing/curriculum';
import { activityWeek, attemptLabel, comparableGroups, inRange, lessonById, secondsOf, type Category, type Range } from './analytics-model';
import styles from './analytics.module.css';

const categories = {
  typing: { label: 'Typing', href: '/app/typing', action: 'Open Typing Academy' },
  dictation: { label: 'Dictation', href: '/app/dictations', action: 'Choose a dictation' },
  exam: { label: 'Exams', href: '/app/exams', action: 'Open Exam Simulator' },
};

const fullDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const timestamp = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
function dateLabel(value: string, format = fullDate) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? format.format(date) : 'Date unavailable';
}
const score = (value: number) => Number.isFinite(value) ? value.toFixed(1) : '—';
const minutes = (seconds: number) => seconds > 0 && seconds < 30 ? '<1 min' : `${Math.round(seconds / 60)} min`;
const sessionIcons = { typing: Keyboard, dictation: Headphones, exam: GraduationCap };

function SessionList({ attempts }: { attempts: Attempt[] }) {
  return <ul className={styles.sessions}>{attempts.map(attempt => {
    const Icon = sessionIcons[attempt.mode as Category] ?? Activity;
    return <li key={attempt.id} data-mode={attempt.mode}>
    <span className={styles.sessionIcon}><Icon size={16} aria-hidden="true" /></span>
    <div><strong>{attempt.title}</strong><small>{attemptLabel(attempt)} · {dateLabel(attempt.createdAt)}</small></div>
    <span className={styles.sessionResult}><strong>{score(attempt.netWpm)}</strong> {lessonById.has(attempt.dictationId) && attempt.mode === 'typing' ? 'WPM' : 'net WPM'} · <strong>{score(attempt.accuracy)}%</strong><small>{attempt.errors} errors · {minutes(secondsOf(attempt))}</small></span>
  </li>;
  })}</ul>;
}

function Trends({ attempts, category }: { attempts: Attempt[]; category: Category }) {
  const [metric, setMetric] = useState<'netWpm' | 'accuracy'>('netWpm');
  const [groupId, setGroupId] = useState('');
  const groups = comparableGroups(attempts, category);
  const group = groups.find(item => item.id === groupId) ?? groups[0];
  const data = (group?.attempts ?? []).slice().reverse()
    .map((attempt, index) => ({ number: index + 1, date: dateLabel(attempt.createdAt, timestamp), value: attempt[metric] }))
    .filter(point => Number.isFinite(point.value));
  const accuracy = metric === 'accuracy';
  const unit = accuracy ? '%' : group?.lesson ? 'WPM' : 'net WPM';
  const latest = data.at(-1);
  const summary = !latest ? 'No recorded measurements in this range.' : data.length === 1
    ? `One measurement recorded · ${score(latest.value)} ${unit}. Complete another comparable session to see a trend.`
    : `${data.length} measurements · Latest ${score(latest.value)} ${unit}`;
  const speeds = group?.attempts.map(item => item.netWpm).filter(Number.isFinite) ?? [];
  const accuracies = group?.attempts.map(item => item.accuracy).filter(Number.isFinite) ?? [];

  return <section className={styles.panel} data-category={category} aria-labelledby="performance-heading">
    <div className={styles.panelHeading}><div><h2 id="performance-heading">{categories[category].label} performance</h2>{group && <p>{group.label} · {group.lesson ? 'Typing lessons' : category === 'typing' ? 'Typing practice' : 'Same passage and title'}</p>}</div><ChartNoAxesCombined size={22} aria-hidden="true" /></div>
    {group ? <>
      <div className={styles.chartControls}>
        <label>Comparison<select value={group.id} onChange={event => setGroupId(event.target.value)}>
          {groups.map((item, index) => <option key={item.id} value={item.id}>{item.label}{groups.some(other => other.id !== item.id && other.label === item.label) ? ` (${index + 1})` : ''}</option>)}
        </select></label>
        <div className={styles.controls} role="group" aria-label="Trend metric">
          <button type="button" aria-pressed={!accuracy} onClick={() => setMetric('netWpm')}>Speed</button>
          <button type="button" aria-pressed={accuracy} onClick={() => setMetric('accuracy')}>Accuracy</button>
        </div>
      </div>
      <div className={styles.measurements}>
        <span>Best speed <strong>{speeds.length ? `${score(Math.max(...speeds))} ${group.lesson ? 'WPM' : 'net WPM'}` : '—'}</strong></span>
        <span>Average accuracy <strong>{accuracies.length ? `${score(accuracies.reduce((sum, value) => sum + value, 0) / accuracies.length)}%` : '—'}</strong></span>
      </div>
      <h3>{accuracy ? 'Accuracy' : 'Speed'} by attempt · {unit}</h3>
      <p role="status">{summary}</p>
      {data.length > 1 && <>
        <div className={styles.chart}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 12, right: 14, bottom: 0, left: 0 }} accessibilityLayer>
              <CartesianGrid vertical={false} stroke="var(--border-default)" />
              <XAxis dataKey="number" type="number" domain={['dataMin', 'dataMax']} allowDecimals={false} tickFormatter={number => `#${number}`} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} minTickGap={18} tickLine={false} />
              <YAxis width={38} domain={accuracy ? [0, 100] : [0, (max: number) => Math.max(10, Math.ceil(max / 10) * 10)]} tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} tickLine={false} />
              <Tooltip labelFormatter={(_, entries) => entries[0] ? `#${entries[0].payload.number} · ${entries[0].payload.date}` : ''} formatter={value => [`${value} ${unit}`, accuracy ? 'Accuracy' : 'Speed']} contentStyle={{ background: 'var(--surface)', color: 'var(--text-primary)', borderColor: 'var(--border-default)' }} itemStyle={{ color: 'var(--text-primary)' }} />
              <Line dataKey="value" type="linear" stroke="var(--series)" strokeWidth={2.5} dot={data.length <= 20 ? { r: 3 } : false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <details className={styles.disclosure}><summary>View chart measurements</summary><ol className={styles.chartValues}>{data.map(point => <li key={point.number}><span>#{point.number} · {point.date}</span><strong>{score(point.value)} {unit}</strong></li>)}</ol></details>
      </>}
    </> : <div className={styles.empty}><p>No {categories[category].label.toLowerCase()} sessions in this range.</p><Link href={categories[category].href}>{categories[category].action} <ArrowRight size={16} aria-hidden="true" /></Link></div>}
  </section>;
}

export default function Analytics() {
  const { state, ready } = useProgress();
  const [range, setRange] = useState<Range>('30');
  const [selectedCategory, setCategory] = useState<Category>();
  const [layout, setLayout] = useState<CourseLayoutId>();
  if (!ready) return <p aria-busy="true">Loading your saved practice…</p>;

  const now = new Date();
  const attempts = [...state.attempts].sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));
  const filtered = inRange(attempts, range, now);
  const newestPerformance = (filtered.length ? filtered : attempts).find(attempt =>
    attempt.mode === 'typing' || attempt.mode === 'dictation' || attempt.mode === 'exam');
  const category = selectedCategory ?? (newestPerformance?.mode as Category | undefined) ?? 'typing';
  const week = activityWeek(attempts, now);
  const activeDays = week.filter(day => day.count > 0).length;
  const weeklySeconds = week.reduce((sum, day) => sum + day.seconds, 0);
  const maxSeconds = Math.max(1, ...week.map(day => day.seconds));
  const examAttempts = filtered.filter(attempt => attempt.mode === 'exam');
  const latestExam = examAttempts[0];
  const lastLesson = attempts.filter(attempt => attempt.mode === 'typing').map(attempt => lessonById.get(attempt.dictationId)).find(Boolean);
  const completion = new Set(state.lessonIds);
  const currentLayout = layout ?? lastLesson?.layoutId ?? typingLessons.find(lesson => completion.has(lesson.id))?.layoutId
    ?? (state.profile.language === 'Hindi' ? 'hi_inscript' : 'en_qwerty');
  const course = typingLessons.filter(lesson => lesson.layoutId === currentLayout);
  const completed = course.filter(lesson => completion.has(lesson.id)).length;
  const completionPercent = course.length ? completed / course.length * 100 : 0;
  const modules = [...new Set(course.map(lesson => lesson.module))];
  const nextLesson = course.find(lesson => !completion.has(lesson.id));
  const review = filtered.slice(0, 3).some(attempt => attempt.mistakes.length > 0 && attempt.typedText.trim());
  const rangeLabel = range === 'all' ? 'All saved practice' : `Last ${range} days`;

  return <div className={styles.report}>
    <header className={styles.header}>
      <div><h1>Your learning progress</h1><p>See what you practised and where to focus next.</p></div>
      {attempts.length > 0 && <div className={styles.headerActions}>
        <label>Reporting period<select value={range} onChange={event => setRange(event.target.value as Range)}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="all">All time</option></select></label>
        <a href="#practice-history"><History size={17} aria-hidden="true" /> History</a>
      </div>}
    </header>

    {attempts.length === 0 ? <section className={`${styles.panel} ${styles.first}`}>
      <Activity size={26} aria-hidden="true" /><div><h2>Your first result starts here</h2><p>Finish a practice session to see your speed, accuracy, and weekly activity.</p>
      <Link className={styles.primary} href="/app/practice?id=daily-practice">Start a practice session <ArrowRight size={16} aria-hidden="true" /></Link></div>
    </section> : <>
      <div className={styles.overview} aria-label="Practice overview">
        <div><CalendarDays size={19} aria-hidden="true" /><span>Last 7 days</span><strong>{activeDays} of 7 days active</strong></div>
        <div><Clock3 size={19} aria-hidden="true" /><span>Completed practice · {rangeLabel}</span><strong>{minutes(filtered.reduce((sum, attempt) => sum + secondsOf(attempt), 0))}</strong></div>
        <div><Activity size={19} aria-hidden="true" /><span>Completed attempts · {rangeLabel}</span><strong>{filtered.length}</strong></div>
      </div>
      <div className={styles.controls} role="group" aria-label="Performance category">{(Object.keys(categories) as Category[]).map(key =>
        <button type="button" key={key} aria-pressed={key === category} onClick={() => setCategory(key)}>{categories[key].label}</button>)}</div>
      <Trends key={category} attempts={filtered} category={category} />
    </>}

    {(attempts.length > 0 || typingLessons.some(lesson => completion.has(lesson.id))) && <div className={styles.support}>
      {attempts.length > 0 && <section className={`${styles.panel} ${styles.week}`} aria-labelledby="week-heading">
        <div className={styles.panelHeading}><div><h2 id="week-heading">Practice consistency</h2><p>Last 7 days · {activeDays} active days · {minutes(weeklySeconds)} practiced</p></div><CalendarDays size={20} aria-hidden="true" /></div>
        <ul className={styles.weekBars}>{week.map((day, index) => <li key={day.date.toISOString()}>
          <span className={styles.barTrack} aria-hidden="true"><span data-active={day.count > 0} style={{ height: day.count ? `max(4px, ${day.seconds / maxSeconds * 100}%)` : 0 }} /></span>
          <span aria-hidden="true">{index === 6 ? 'Today' : day.date.toLocaleDateString(undefined, { weekday: 'short' })}</span>
          <strong aria-hidden="true">{day.count ? minutes(day.seconds).replace(' min', 'm') : '—'}</strong>
          <span className={styles.srOnly}>{fullDate.format(day.date)}: {day.count ? `${day.count} completed · ${minutes(day.seconds)}` : 'No completed practice'}</span>
        </li>)}</ul>
        <details className={styles.disclosure}><summary>Daily practice time</summary><ul className={styles.chartValues}>{week.map(day => <li key={day.date.toISOString()}><span>{fullDate.format(day.date)}</span><strong>{day.count ? minutes(day.seconds) : 'No practice'}</strong></li>)}</ul></details>
      </section>}
      <section className={styles.panel} aria-labelledby="skill-heading">
        <div className={styles.panelHeading}><div><h2 id="skill-heading">Typing course progress</h2><p>Lifetime lesson completion</p></div><GraduationCap size={21} aria-hidden="true" /></div>
        <label className={styles.layout}>Keyboard layout<select value={currentLayout} onChange={event => setLayout(event.target.value as CourseLayoutId)}>
          {courseLayouts.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>
        <div className={styles.courseProgress}>
          <div className={styles.progressRing} style={{ '--completion': `${completionPercent}%` } as CSSProperties} aria-hidden="true"><strong>{Math.round(completionPercent)}%</strong></div>
          <p><strong>{completed} of {course.length}</strong><br />Lessons complete</p>
        </div>
        <details className={styles.disclosure}><summary>Course stages</summary><ul className={styles.chartValues}>{modules.map(module => {
          const lessons = course.filter(lesson => lesson.module === module);
          return <li key={module}><span>{module}</span><strong>{lessons.filter(lesson => completion.has(lesson.id)).length} / {lessons.length}</strong></li>;
        })}</ul></details>
        <Link href="/app/typing">Open Typing Academy <ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
    </div>}

    {attempts.length > 0 && <>
      <section className={`${styles.panel} ${styles.exam}`} data-empty={!latestExam} aria-labelledby="exam-summary-heading">
        <div className={styles.panelHeading}><div><h2 id="exam-summary-heading">Exam preparation</h2><p>{rangeLabel}{latestExam ? ` · ${examAttempts.length} completed ${examAttempts.length === 1 ? 'mock' : 'mocks'}` : ' · No completed mocks'}</p></div><Link href="/app/exams">Exam Simulator <ArrowRight size={16} aria-hidden="true" /></Link></div>
        {latestExam && <p>Latest mock · <strong>{latestExam.title}</strong> · {score(latestExam.netWpm)} net WPM · {score(latestExam.accuracy)}% accuracy</p>}
      </section>
      <section className={styles.panel} id="practice-history" aria-labelledby="history-heading">
        <div className={styles.panelHeading}><div><h2 id="history-heading">Recent practice</h2><p>{rangeLabel} · All practice types</p></div><Link href="/app/mistakes">Review mistakes <ArrowRight size={16} aria-hidden="true" /></Link></div>
        {filtered.length ? <SessionList attempts={filtered.slice(0, 5)} /> : <p>No completed attempts in this period.</p>}
        {(attempts.length > 5 || filtered.length < attempts.length) && <details className={styles.disclosure}><summary>View all saved practice history ({attempts.length})</summary><SessionList attempts={attempts} /></details>}
      </section>
      <section className={`${styles.panel} ${styles.next}`} aria-labelledby="next-heading">
        <div className={styles.panelHeading}><Target size={20} aria-hidden="true" /><div><h2 id="next-heading">Next practice</h2><p>{review ? 'Review mistakes from a recent session.' : nextLesson ? nextLesson.title : 'General guidance · Plan your next session.'}</p></div></div>
        <div className={styles.nextActions}>
          <Link href={review ? '/app/mistakes' : nextLesson ? courseUrl(currentLayout, nextLesson.id) : '/app/study-plan'}>{review ? 'Review recorded errors' : nextLesson ? 'Continue typing course' : 'Open study plan'} <ArrowRight size={16} aria-hidden="true" /></Link>
          <Link href="/app/practice">New session <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>
    </>}
  </div>;
}
