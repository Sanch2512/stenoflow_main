import { useEffect, useRef, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, CheckCircle2, CircleAlert, Clock3, Gauge, ListChecks, RotateCcw, Target } from 'lucide-react';
import { courseUrl, type CourseLayoutId } from './course-config';
import type { CourseLesson } from './curriculum';
import type { lessonMetrics } from './lesson-metrics';
import styles from './typing-learning.module.css';

export default function TypingResults({ lesson, nextLesson, layoutId, passed, metrics, seconds, onRetry, children }: {
  lesson: CourseLesson;
  nextLesson?: CourseLesson;
  layoutId: CourseLayoutId;
  passed: boolean;
  metrics: ReturnType<typeof lessonMetrics>;
  seconds: number;
  onRetry: () => void;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);

  const comparison = [
    { label: 'Accuracy', actual: metrics.accuracy, target: lesson.targetAccuracy, unit: '%', Icon: Target },
    { label: 'Typing speed', actual: metrics.wpm, target: lesson.targetWpm, unit: ' WPM', Icon: Gauge },
    { label: 'Passage coverage', actual: metrics.completion, target: 95, unit: '%', Icon: ListChecks },
  ];
  const targetsMet = comparison.filter(({ actual, target }) => actual >= target).length;
  const nextFocus = passed
    ? nextLesson ? 'Build on this result with the next lesson.' : 'Revisit this lesson to reinforce the skill, or choose another exercise in the learning path.'
    : metrics.completion < 95 ? 'Work through more of the passage at a steady pace before adding speed.'
    : metrics.accuracy < lesson.targetAccuracy ? 'Review your answer and focus on accuracy before increasing speed.'
    : 'Repeat the passage at a slightly faster pace while keeping your accuracy steady.';
  const nextHref = passed && nextLesson ? courseUrl(layoutId, nextLesson.id) : undefined;
  const courseHref = courseUrl(layoutId);
  const duration = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  return <section className={styles.resultsSummary} aria-labelledby="typing-result-heading" data-passed={passed}>
    <header className={styles.resultsHeading}>
      <span className={styles.resultsIcon}>{passed ? <CheckCircle2 size={26} aria-hidden="true" /> : <Target size={26} aria-hidden="true" />}</span>
      <div>
        <h1 id="typing-result-heading" tabIndex={-1} ref={heading}>{passed ? 'Lesson completed' : 'Practice complete'}</h1>
        <p lang={layoutId === 'en_qwerty' ? 'en' : 'hi'}>{lesson.title}</p>
        <p>{passed ? 'You met all three lesson targets.' : 'Your attempt is recorded.'}</p>
      </div>
      <span className={styles.resultCount}>{targetsMet} of {comparison.length} targets met</span>
    </header>
    <dl className={styles.resultMetrics}>
      {comparison.map(({ label, actual, target, unit, Icon }) => <div key={label}>
        <dt><Icon size={16} aria-hidden="true" />{label}</dt>
        <dd><strong>{actual}{unit}</strong><span>Target {target}{unit}</span>
          <span className={styles.targetStatus} data-met={actual >= target}>{actual >= target ? 'Target met' : 'Below target'}</span>
          <span className={styles.targetTrack} aria-hidden="true"><i style={{ width: `${target > 0 ? Math.min(100, Math.max(0, actual / target * 100)) : 100}%` }} /></span>
        </dd>
      </div>)}
    </dl>
    <dl className={styles.resultFacts}>
      <div><dt><CircleAlert size={15} aria-hidden="true" /> Errors</dt><dd>{metrics.errors}</dd></div>
      <div><dt><Clock3 size={15} aria-hidden="true" /> Practice time</dt><dd>{duration}</dd></div>
    </dl>
    <div className={styles.resultFocus}><BookOpen size={18} aria-hidden="true" /><div><h3>Next focus</h3><p>{nextFocus}</p></div></div>
    <div className={styles.resultActions}>
      {nextHref && <Link href={nextHref} className="typing-action-primary">Next lesson <ArrowRight size={16} aria-hidden="true" /></Link>}
      <button type="button" className={nextHref ? 'typing-action-secondary' : 'typing-action-primary'} onClick={onRetry}><RotateCcw size={16} aria-hidden="true" /> Retry lesson</button>
      <Link href={courseHref} className="typing-action-secondary">Learning path</Link>
    </div>
    <details className={styles.assistance}>
      <summary>Review your attempt</summary>
      {children}
    </details>
  </section>;
}
