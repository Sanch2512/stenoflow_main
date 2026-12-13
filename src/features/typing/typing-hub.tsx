import Link from 'next/link';
import { ArrowRight, Check, ChevronDown, Clock3, Gauge, Keyboard, Layers, Target } from 'lucide-react';
import type { Attempt } from '@/lib/store';
import { courseLayouts, courseUrl, type CourseLayoutId } from './course-config';
import type { CourseLesson } from './curriculum';
import { getKeyMap } from './layouts';
import TypingAcademy from './typing-academy';
import styles from './typing-learning.module.css';

export default function TypingHub({ layoutId, lessons, lessonIds, attempts }: {
  layoutId: CourseLayoutId;
  lessons: CourseLesson[];
  lessonIds: string[];
  attempts: Attempt[];
}) {
  const layout = courseLayouts.find(item => item.id === layoutId)!;
  const completed = new Set(lessonIds);
  const lessonKeys = new Set(lessons.map(lesson => lesson.id));
  const complete = lessons.filter(lesson => completed.has(lesson.id)).length;
  const next = lessons.find(lesson => !completed.has(lesson.id));
  const recommended = next ?? lessons[0];
  const latest = attempts.find(attempt => attempt.mode === 'typing' && lessonKeys.has(attempt.dictationId));
  const percent = lessons.length ? complete / lessons.length * 100 : 0;
  const keyMap = getKeyMap(layoutId);
  const focusKeys = [...new Set(recommended?.focusKeys)].filter(key =>
    /^\S$/u.test(key) && (layoutId === 'en_qwerty' || keyMap[key])
  ).slice(0, 4);

  return (
    <div className={styles.hub}>
      <header className={styles.hubHeader}>
        <div><h1>Your typing journey</h1><p>Build keyboard fluency one focused lesson at a time.</p></div>
        <details className={styles.layoutMenu} key={layoutId}>
          <summary><Keyboard size={19} aria-hidden="true" /><span><strong>{layout.name}</strong><small>{layout.language}</small></span><ChevronDown size={16} aria-hidden="true" /></summary>
          <nav aria-label="Keyboard layout courses">{courseLayouts.map(item => (
            <Link key={item.id} href={courseUrl(item.id)} aria-current={item.id === layoutId ? 'page' : undefined}>
              <span><strong>{item.name}</strong><small>{item.language}</small></span>
              {item.id === layoutId && <Check size={17} aria-label="Selected" />}
            </Link>
          ))}</nav>
        </details>
      </header>

      <div className={styles.overview}>
        {recommended && <section className={styles.recommend} aria-labelledby="typing-recommendation">
          <div className={styles.recommendCopy}>
            <p className={styles.eyebrow}>{next ? 'Recommended lesson' : 'Course revision'}</p>
            <h2 id="typing-recommendation">{recommended.title}</h2>
            <p>{recommended.description}</p>
            <div className={styles.lessonFacts}><span><Layers size={15} aria-hidden="true" />{recommended.module}</span><span><Clock3 size={15} aria-hidden="true" />{Math.round(recommended.durationSeconds / 60)} min</span></div>
            <Link className={styles.heroAction} href={courseUrl(layoutId, recommended.id)}>{next ? 'Open lesson' : 'Revisit lesson'} <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className={styles.keyboardArt} aria-hidden="true">
            {focusKeys.length ? <div className={styles.focusKeys}>{focusKeys.map(key => <kbd key={key}>
              {layoutId === 'en_qwerty' ? key.toUpperCase() : <><small>{key}</small><span lang="hi">{keyMap[key]}</span></>}
            </kbd>)}</div> : <Keyboard size={54} strokeWidth={1.35} />}
          </div>
        </section>}
        <section className={styles.progressCard} aria-labelledby="typing-progress">
          <div className={styles.progressRing} role="progressbar" aria-label="Course progress" aria-valuenow={complete} aria-valuemax={lessons.length || 1} aria-valuetext={`${complete} of ${lessons.length} lessons complete`}>
            <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" /><circle cx="40" cy="40" r="34" pathLength="100" strokeDasharray={`${percent} 100`} /></svg>
            <strong aria-hidden="true">{Math.round(percent)}%</strong>
          </div>
          <div>
            <h2 id="typing-progress">Course progress</h2>
            <p><strong>{complete} / {lessons.length}</strong> lessons complete</p>
            {complete === 0 && <small>Complete your first lesson to begin.</small>}
            {lessons.length > 0 && complete === lessons.length && <small>Course complete. Revisit any lesson for practice.</small>}
          </div>
        </section>
      </div>

      <section className={styles.performance} aria-labelledby="typing-performance">
        <div className={styles.performanceIntro}>
          <span className={styles.performanceIcon}><Gauge size={21} aria-hidden="true" /></span>
          <div><h2 id="typing-performance">Latest lesson performance</h2><p>{latest ? latest.title : 'Finish a lesson to measure your starting speed and accuracy.'}</p></div>
        </div>
        {latest ? <dl>
          <div><dt><Gauge size={16} aria-hidden="true" /> Speed</dt><dd>{latest.wpm} WPM</dd></div>
          <div><dt><Target size={16} aria-hidden="true" /> Accuracy</dt><dd>{latest.accuracy}%</dd></div>
        </dl> : recommended && <Link href={courseUrl(layoutId, recommended.id)}>Find your starting speed <ArrowRight size={16} aria-hidden="true" /></Link>}
      </section>

      <TypingAcademy key={layoutId} layoutId={layoutId} lessons={lessons} completed={completed} recommended={recommended} next={next} />
      <details className={styles.layoutNote}><summary>About {layout.name}</summary><p>{layout.note}</p></details>
    </div>
  );
}
