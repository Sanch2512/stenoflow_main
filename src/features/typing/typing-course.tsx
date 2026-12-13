'use client';
import {useEffect,useMemo,useRef,useState,type KeyboardEvent} from 'react';
import Link from 'next/link';
import {ArrowLeft,ArrowRight,Clock3,Keyboard,RotateCcw,Target} from 'lucide-react';
import {useProgress} from '@/lib/store';
import {scoreAttempt} from '@/lib/scoring';
import {courseLayouts,courseUrl,isCourseLayout,type CourseLayoutId} from './course-config';
import {typingLessons,type CourseLesson} from './curriculum';
import {convertKeystrokes,getKeyMap,getTypingLayout} from './layouts';
import KeyboardGuide,{physicalCharacter} from './keyboard-guide';
import {lessonMetrics,passesLesson} from './lesson-metrics';
import TypingHub from './typing-hub';
import TypingResults from './typing-results';
import styles from './typing-learning.module.css';
import './typing-course.css';

type InputMode='keys'|'unicode';
const displayTime=(seconds:number)=>`${Math.floor(seconds/60).toString().padStart(2,'0')}:${Math.floor(seconds%60).toString().padStart(2,'0')}`;

function HindiOutput({ value }: { value: string }) {
 return <div className={`typing-preview ${styles.hindiOutput}`} aria-labelledby="lesson-hindi-output">
  <div><strong id="lesson-hindi-output">Your Hindi input</strong><small>Converted output</small></div>
  <p lang="hi">{value || 'आपकी टाइपिंग यहाँ दिखेगी'}</p>
 </div>;
}

export default function TypingCourse({layoutParam,lessonParam}:{layoutParam:string|null;lessonParam:string|null}){
 const progress=useProgress();
 const layoutId:CourseLayoutId=isCourseLayout(layoutParam)?layoutParam:'en_qwerty';
 const layout=courseLayouts.find(item=>item.id===layoutId)!;
 const lessons=typingLessons.filter(item=>item.layoutId===layoutId);
 const lesson=lessonParam?lessons.find(item=>item.id===lessonParam):undefined;
 if(!progress.ready)return <div className="loading-shell"><div className="skeleton"/><div className="skeleton"/></div>;
 return lesson ? <section className={'typing-course ' + styles.player}>
  <header className={styles.playerHeader}>
   <Link href={courseUrl(layoutId)} className="typing-back"><ArrowLeft size={17} aria-hidden="true"/> Learning path</Link>
   <div><p>{layout.name} · {lesson.module}</p><h1>{lesson.title}</h1><p>{lesson.description}</p></div>
  </header>
  <LessonPlayer key={lesson.id} lesson={lesson} layoutId={layoutId} nextLesson={lessons[lessons.indexOf(lesson)+1]}/>
 </section> : <TypingHub layoutId={layoutId} lessons={lessons} lessonIds={progress.state.lessonIds} attempts={progress.state.attempts}/>;
}

function LessonPlayer({lesson,layoutId,nextLesson}:{lesson:CourseLesson;layoutId:CourseLayoutId;nextLesson?:CourseLesson}){
 const progress=useProgress();
 const input=useRef<HTMLTextAreaElement>(null);
 const passage=useRef<HTMLDivElement>(null);
 const [inputMode,setInputMode]=useState<InputMode>('keys');
 const [raw,setRaw]=useState('');const [unicode,setUnicode]=useState('');const [activeKey,setActiveKey]=useState('');const [running,setRunning]=useState(false);const [elapsed,setElapsed]=useState(0);const [finished,setFinished]=useState(false);const [backspaces,setBackspaces]=useState(0);
 const [notice,setNotice]=useState('');
 const displayed=inputMode==='keys'?convertKeystrokes(layoutId,raw):unicode;
 const metrics=useMemo(()=>lessonMetrics(lesson.text,displayed,Math.max(1,elapsed),finished),[lesson.text,displayed,elapsed,finished]);
 const passed=finished&&passesLesson(metrics,lesson.targetWpm,lesson.targetAccuracy);
 const hindi=layoutId!=='en_qwerty';
 const converted=hindi&&inputMode==='keys';
 const sample=layoutId==='hi_inscript'?'kj lj lk':'dj rj rd';
 const keyMap=getKeyMap(layoutId);
 const lessonKeys=[...new Set(lesson.focusKeys)].filter(key=>key.trim()).slice(0,6);
 const assistance=finished?'This attempt is finished. Choose Try again to practise the keys.':
  running?(converted?'Type on your laptop keyboard or use the on-screen keys.':inputMode==='keys'?'Type on your keyboard or use the on-screen keys.':hindi?'Type using your device’s configured Hindi input method.':'Type using your device’s keyboard.'):
  elapsed>0?'Resume the lesson to continue typing.':inputMode==='keys'?'Start the lesson to type with a physical keyboard or the on-screen keys.':hindi?'Start the lesson, then type with your device’s configured Hindi input method.':'Start the lesson, then type with your device’s keyboard.';
 useEffect(()=>{if(!running)return;const timer=window.setInterval(()=>setElapsed(value=>value+1),1000);return()=>window.clearInterval(timer)},[running]);
 useEffect(()=>{if(running&&elapsed>=lesson.durationSeconds)finish();},[elapsed,running,lesson.durationSeconds]);
 useEffect(()=>{if(running&&displayed.length>=lesson.text.length&&metrics.accuracy>=95)finish();},[displayed,running,lesson.text.length,metrics.accuracy]);

 useEffect(() => {
   const container = passage.current;
   const caret = container?.querySelector<HTMLElement>('.caret');
   if (container && caret) {
     const containerRect = container.getBoundingClientRect();
     const caretRect = caret.getBoundingClientRect();
     const offset = caretRect.top - containerRect.top + container.scrollTop;
     if (caretRect.top < containerRect.top || caretRect.bottom > containerRect.bottom) container.scrollTop = offset - container.clientHeight / 2;
   }
 }, [displayed, running]);
 function start(){
  if(finished)return;
  setRunning(true);
  setTimeout(()=>input.current?.focus(),30);
  if(lesson.mode === 'dictation') {
    const u = new SpeechSynthesisUtterance(lesson.text);
    u.lang = layoutId === 'en_qwerty' ? 'en-US' : 'hi-IN';
    u.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }
}
 function finish(){if(finished)return;window.speechSynthesis.cancel();setRunning(false);setFinished(true);const seconds=Math.max(1,elapsed);const result=lessonMetrics(lesson.text,displayed,seconds,true);const scored=scoreAttempt(lesson.text,displayed,seconds,backspaces);progress.addAttempt({id:crypto.randomUUID(),dictationId:lesson.id,title:lesson.title,createdAt:new Date().toISOString(),mode:'typing',elapsedSeconds:seconds,wpm:result.wpm,netWpm:result.wpm,accuracy:result.accuracy,errors:result.errors,words:scored.typedWords,backspaces,mistakes:scored.alignment.filter(word=>word.type!=='correct').map(word=>({expected:word.expected,actual:word.actual,type:word.type})),typedText:displayed,referenceText:lesson.text});if(passesLesson(result,lesson.targetWpm,lesson.targetAccuracy))progress.completeLesson(lesson.id)}
 function reset(){window.speechSynthesis.cancel();setRaw('');setUnicode('');setElapsed(0);setFinished(false);setRunning(false);setBackspaces(0);setNotice('')}
 function changeMode(mode:InputMode){if(running||raw||unicode){setNotice('Restart this lesson before changing input mode.');return}setInputMode(mode);setNotice('')}
 function addKey(key:string){if(!running||finished)return;if(key==='Backspace'){setRaw(value=>value.slice(0,-1));setBackspaces(value=>value+1)}else setRaw(value=>value+key);setActiveKey(key);input.current?.focus()}
 function onKeyDown(event:KeyboardEvent<HTMLTextAreaElement>){if(inputMode!=='keys'||!running)return;if(event.ctrlKey||event.metaKey||event.altKey)return;if(event.key==='Backspace'){event.preventDefault();addKey('Backspace');return}const key=physicalCharacter(event);if(key){event.preventDefault();addKey(key);return}if(event.key==='Enter'){event.preventDefault();addKey('\n')}}
 const exercise = <>
  {(!lesson.mode || lesson.mode === 'practice') && (
    <div className="typing-exercise monkey-type">
      <div className="typing-exercise-head"><span>TYPE THE PASSAGE</span><span>{metrics.completion}% complete</span></div>
      <div ref={passage} className={`monkey-text ${running ? 'is-running' : ''}`} onClick={() => { if (!finished) { if (!running) start(); else input.current?.focus(); } }} lang={layoutId==='en_qwerty'?'en':'hi'}>
        {lesson.text.split(' ').map((word, wordIdx, wordsArr) => {
          const wordStartIdx = wordsArr.slice(0, wordIdx).reduce((acc, w) => acc + w.length + 1, 0);
          if (layoutId !== 'en_qwerty') {
            const typed = displayed.slice(wordStartIdx, wordStartIdx + word.length);
            const state = typed.length === word.length ? (typed === word ? 'correct' : 'incorrect') : '';
            const current = running && displayed.length >= wordStartIdx && displayed.length <= wordStartIdx + word.length;
            return <span key={wordIdx} className={styles.hindiWord} data-state={state}>{current && <span className="caret" aria-hidden="true"/>}{word}{' '}</span>;
          }
          return (
            <div key={wordIdx} className="monkey-word">
              {word.split('').map((char, charIdx) => {
                const i = wordStartIdx + charIdx;
                let state = '';
                if (i < displayed.length) {
                  state = displayed[i] === char ? 'correct' : 'incorrect';
                }
                return (
                  <span key={i} className={`char ${state}`}>
                    {i === displayed.length && running && <span className="caret"></span>}
                    {char}
                  </span>
                );
              })}
              {wordIdx < wordsArr.length - 1 && (
                <span className={`char space ${wordStartIdx + word.length < displayed.length ? (displayed[wordStartIdx + word.length] === ' ' ? 'correct' : 'incorrect') : ''}`}>
                  {wordStartIdx + word.length === displayed.length && running && <span className="caret"></span>}
                  {' '}
                </span>
              )}
            </div>
          );
        })}
        {displayed.length === lesson.text.length && running && <span className="caret end-caret"></span>}
      </div>
      {converted&&<HindiOutput value={displayed}/>}
      <label className={styles.inputLabel} htmlFor="typing-lesson-answer">{converted?'Keyboard sequence':'Your answer'}</label>
      <textarea id="typing-lesson-answer" className={converted?styles.rawInput:undefined} ref={input} value={inputMode==='keys'?raw:unicode} onChange={event=>{if(inputMode==='keys')setRaw(event.target.value);else setUnicode(event.target.value)}} onKeyDown={onKeyDown} onPaste={event=>{event.preventDefault();setNotice('Paste is disabled in lessons so the result measures your typing.')}} disabled={!running||finished} lang={inputMode==='unicode'&&layoutId!=='en_qwerty'?'hi':'en'} spellCheck={false} autoCorrect="off" autoCapitalize="off" placeholder={running ? "Enter your answer" : "Start the lesson to enable typing"}/>
    </div>
  )}

  {lesson.mode === 'dictation' && (
    <div className="typing-exercise">
      <div className="typing-exercise-head">
        <span>AUDIO DICTATION</span>
        <span>{metrics.completion}% complete</span>
      </div>
      <div style={{ padding: '40px 23px', textAlign: 'center', background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
        <h3 style={{ fontSize: '24px', marginBottom: '10px', color: running ? 'var(--primary)' : 'var(--ink)' }}>
          {running ? '🔊 Dictation playing...' : '🎧 Ready for dictation'}
        </h3>
        <p style={{ color: 'var(--muted)', fontSize: '14px' }}>
          {running ? 'Type exactly what you hear in the box below.' : 'Press "Start lesson" to begin the audio.'}
        </p>
      </div>
      <textarea ref={input} value={inputMode==='keys'?raw:unicode} onChange={event=>{if(inputMode==='keys')setRaw(event.target.value);else setUnicode(event.target.value)}} onKeyDown={onKeyDown} onPaste={event=>{event.preventDefault();setNotice('Paste is disabled.')}} disabled={!running||finished} aria-label="Type what you hear" lang={inputMode==='unicode'&&layoutId!=='en_qwerty'?'hi':'en'} spellCheck={false} autoCorrect="off" autoCapitalize="off" placeholder={running?'Start typing here...':''} />
      {converted&&<HindiOutput value={displayed}/>}
    </div>
  )}

  {lesson.mode === 'exam' && (
    <div className="typing-exercise">
      <div className="typing-exercise-head">
        <span>EXAM SIMULATION - NO LIVE FEEDBACK</span>
        <span>{metrics.completion}% complete</span>
      </div>
      <p className="typing-reference" lang={layoutId==='en_qwerty'?'en':'hi'}>
        {lesson.text}
      </p>
      <div className="typing-exercise-head">
        <span>YOUR TRANSCRIPTION</span>
        <span>{inputMode==='keys'?'Physical key sequence':'Unicode text'}</span>
      </div>
      <textarea ref={input} value={inputMode==='keys'?raw:unicode} onChange={event=>{if(inputMode==='keys')setRaw(event.target.value);else setUnicode(event.target.value)}} onKeyDown={onKeyDown} onPaste={event=>{event.preventDefault();setNotice('Paste is disabled.')}} disabled={!running||finished} aria-label="Type your transcription" lang={inputMode==='unicode'&&layoutId!=='en_qwerty'?'hi':'en'} spellCheck={false} autoCorrect="off" autoCapitalize="off" placeholder={running?'Start transcribing here...':'Press Start lesson to begin.'} />
      {converted&&<HindiOutput value={displayed}/>}
    </div>
  )}
 </>;
 if(finished) return <TypingResults lesson={lesson} nextLesson={nextLesson} layoutId={layoutId} passed={passed} metrics={metrics} seconds={Math.max(1,elapsed)} onRetry={reset}>{exercise}</TypingResults>;
 return <>
  <div className={styles.telemetry} aria-label="Lesson performance">
   <div className={styles.countdown}><Clock3 size={18} aria-hidden="true"/><strong>{displayTime(Math.max(0,lesson.durationSeconds-elapsed))}</strong><span>Remaining</span></div>
   <dl className={styles.metrics}>
    <div><dt>Accuracy</dt><dd>{metrics.accuracy.toFixed(1)}%</dd></div>
    <div><dt>Speed</dt><dd>{metrics.wpm.toFixed(1)} <small>WPM</small></dd></div>
    <div><dt>Coverage</dt><dd>{metrics.completion}%</dd></div>
    <div><dt>Errors</dt><dd>{metrics.errors}</dd></div>
   </dl>
  </div>
  <div className={styles.targets}>
   <span><Target size={17} aria-hidden="true"/><strong>Lesson targets</strong></span>
   <dl><div><dt>Accuracy</dt><dd>{lesson.targetAccuracy}%</dd></div><div><dt>Speed</dt><dd>{lesson.targetWpm} WPM</dd></div><div><dt>Coverage</dt><dd>95%</dd></div></dl>
  </div>
  <div className="typing-lesson-toolbar"><div className="typing-mode-select" role="group" aria-label="Input method"><button type="button" className={inputMode==='keys'?'is-active':''} aria-pressed={inputMode==='keys'} onClick={()=>changeMode('keys')}>{hindi?'Built-in layout':'Built-in keyboard'}</button><button type="button" className={inputMode==='unicode'?'is-active':''} aria-pressed={inputMode==='unicode'} onClick={()=>changeMode('unicode')}>{hindi?'System Hindi input':'Device keyboard input'}</button></div></div>
  {notice&&<p className="typing-notice" role="status">{notice}</p>}
  {exercise}
  <div className="typing-lesson-actions">{!running&&!finished?<button className="typing-action-primary" onClick={start}><Keyboard size={17}/> {elapsed?'Resume lesson':'Start lesson'}</button>:null}{running&&<button className="typing-action-secondary" onClick={()=>setRunning(false)}>Pause</button>}{running&&<button className="typing-action-primary" onClick={finish}>Finish &amp; review <ArrowRight size={16}/></button>}{(finished||elapsed>0)&&<button className="typing-action-secondary" onClick={reset}><RotateCcw size={15}/> Try again</button>}</div>
  <details className={styles.assistance}>
   <summary><Keyboard size={18} aria-hidden="true"/> Keyboard assistance <span>{inputMode==='keys' && running ? 'Interactive keys' : 'Layout reference'}</span></summary>
   <p>{assistance}</p>
   {lessonKeys.length>0&&<div className={styles.lessonKeys}><strong>Lesson keys</strong>{lessonKeys.map(key=><kbd key={key}>{key}</kbd>)}</div>}
   <KeyboardGuide layoutId={layoutId} focusKeys={lesson.focusKeys} activeKey={activeKey} onKey={inputMode==='keys'?addKey:undefined}/>
  </details>

  {hindi&&<details className={styles.assistance}><summary>How Hindi input works</summary>
   <p>Built-in layout converts physical key positions using {getTypingLayout(layoutId).name}. The keys follow a fixed layout, so Roman Hindi spelling can produce different text.</p>
   <div className={styles.lessonKeys}>{[...new Set(sample.replaceAll(' ',''))].map(key=><span key={key}><kbd>{key.toUpperCase()}</kbd> <span lang="hi">{keyMap[key]}</span></span>)}</div>
   <p><kbd>{sample}</kbd> → <strong lang="hi">{convertKeystrokes(layoutId,sample)}</strong></p>
   <p>On touch devices, use the on-screen keys or switch to System Hindi input before starting. System Hindi input uses the Hindi keyboard configured on your device.</p>
   {layoutId==='hi_krutidev'&&<p>KrutiDev sequences convert to Unicode for practice. The tutor does not export legacy-font documents.</p>}
  </details>}
  <details className={styles.assistance}><summary>Lesson instructions</summary><ul>{lesson.instructions.map(item=><li key={item}>{item}</li>)}</ul></details>
 </>;
}
