StenoFlow — Complete UI/UX Redesign & Product Experience Strategy
Senior Product Design Audit
Based on your current screenshots, StenoShala's publicly accessible website, educational UX principles, and accessibility standards.

Your current StenoFlow platform has a good foundation for a professional SaaS application, but it does not yet feel like a compelling learning platform.

The main issue is not simply that your colors are boring. It is that the interface currently communicates software and statistics more strongly than learning, progress, achievement, and exam preparation.

That is what I would change.

For a stenography student preparing for SSC, High Court, or another government examination, the ideal experience should create four feelings:
Trust

This platform understands my examination and evaluates me fairly.



Clarity

I immediately know what to practice next.



Progress

I can see that my preparation is improving.



Motivation

I want to return because practice is rewarding and useful.




The goal should be healthy study habits and long-term retention, rather than compulsive engagement. The strongest education platforms make users return because they feel more capable—not because the interface pressures them.
1. Audit of your existing screenshots










Screenshot 1 — Overview Dashboard

The main problems I see are weak visual hierarchy, excessive pale surfaces, limited contrast between sections, statistics showing zeros without a useful next step, and a disproportionately strong emphasis on an empty analytics area.


Screenshot 2 — Typing Learning

The keyboard reference consumes significant visual space, the course progression isn't sufficiently prominent, and the screen doesn't immediately communicate what to type, how long it will take, or what completing the next lesson will achieve.



What is working
Your current interface already has several qualities worth preserving: a relatively clean sidebar, recognizable functional categories, a restrained logo, a functional dashboard structure, and support for different English/Hindi typing layouts.

Don't destroy those foundations by adding excessive gradients, illustrations, animated elements, or colorful cards everywhere. The improvement should come from stronger visual hierarchy and better study workflows.
What should change
Current experience	Required improvement	Priority
Generic greeting	Personalized learning status and next action	P0
Four large zero-value statistic cards	Useful onboarding or real progress indicators	P0
Predominantly white/light-grey interface	Clear brand palette and surface hierarchy	P0
Many sidebar destinations	Student-centric navigation groups	P0
Keyboard dominates lesson screen	Lesson objective and active exercise first	P0
Weak progress visibility	Target WPM, accuracy, milestones	P0
Generic calls to action	Specific actions with time and outcome	P0
Separate practice tools	Connected daily learning journey	P1
Limited visible motivation	Mastery feedback, consistency and improvement	P1
Premium offer in permanent navigation	Contextual, less intrusive upgrade experience	P2

P0 means essential before the main redesign goes live; P1 means important for a complete learning experience; P2 means later optimization.
2. What StenoShala teaches us about your market
I reviewed StenoShala's public website and its publicly accessible typing course. Its strongest advantage is not necessarily the appearance of the interface. It is its alignment with exactly what stenography aspirants search for and practice.

Its visible offering includes exam-specific dictations, Kailash Chandra collections, progressive practice, English/Hindi typing, multiple keyboard layouts, previous-year materials, custom dictations, mistakes and spellings, and leaderboards. Its typing curriculum is split into progressive levels covering fundamentals through exam stamina. 
Stenoshala+1


That suggests an important market requirement: students need both a comprehensive practice library and a way to understand their performance.

However, simply recreating this inventory will not make StenoFlow distinctive.
RECOMMENDED PRODUCT POSITIONING
StenoFlow
Practice with purpose. Improve with proof.

An exam-focused stenography preparation workspace that connects daily dictations, typing, exam simulations, mistake analysis, and measurable progress into one structured learning journey.

Your competitive advantage should be the experience connecting those features:

Open StenoFlow → Understand today's goal → Start a suitable exercise → Get useful feedback → Correct weaknesses → See progress → Return tomorrow.

That journey should guide the entire redesign.
3. The new visual design system
My recommendation is to move toward a modern, calm, premium learning environment—somewhere between a professional productivity application and a structured education platform.

Use the following design references for principles, not for copying their interfaces:










Duolingo
Visible milestones and immediate feedback










Khan Academy
Structured learning and mastery










Linear
Precise, restrained product UI

A. Color psychology and recommended palette
Your existing StenoFlow logo is already close to a deep teal tone. Preserve that brand association but make the surrounding UI more deliberate.

Use teal as your primary brand color, dark navy for authority, blue for information, and warm orange sparingly for achievements.

Primary Teal

#0F766E

Main actions, active navigation, selected controls



Deep Navy

#0F172A

Headings, dark panels, important text



Action Blue

#1D4ED8

Informational actions, charts, learning progress



Achievement Amber

#B45309

Milestones, personal best, warm emphasis



Canvas

#F8FAFC

Application background



White

#FFFFFF

Cards, typing editors, menus



Slate

#475569

Secondary text, descriptions



Border

#E2E8F0

Dividers and subtle card outlines



These are proposed design tokens, not a claim that particular colors automatically improve learning. The emotional effect also depends on contrast, layout, typography, context, and student familiarity.

Color application rule:
- 75–80% of the interface: neutrals, white and near-white.
- 15–20%: primary teal and occasional blue.
- Approximately 5%: achievement, warning, and error accents.
Treat those proportions as a visual starting point, not a rigid engineering requirement.

Use tinted backgrounds such as #E7F5F1 around selected learning cards. Avoid large saturated color blocks across every section.
B. Typography system
Your screenshot uses a decorative serif heading: Good evening, Learner.

It looks editorial, but most of StenoFlow's content is functional: lessons, results, speeds, instructions, timings, and keyboard inputs.

For this use case, a modern sans-serif system would provide greater consistency.
Element	Font	Size / Weight
Page heading	Inter	28–32px / 700
Section heading	Inter	20–22px / 650
Card title	Inter	16–18px / 600
Standard UI text	Inter	14–16px / 400–500
Secondary labels	Inter	12–13px / 500
Major WPM/accuracy numbers	Inter	28–36px / 700
Hindi UI and input text	Noto Sans Devanagari	16–18px / 400–600

Additional rules:
- Use line height around 1.5 for body text and 1.2–1.3 for headings.
- Prefer sentence case over widespread ALL CAPS.
- Don't use light-grey text for important instructions.
- Use tabular numerals in timers, percentages, and progress comparisons.
- Allow a larger font-size preference inside transcription editors.
C. Layout, spacing and surfaces
Property	Desktop recommendation
Sidebar width	240–252px
Top header height	64px
Page horizontal padding	32px
Maximum useful content width	1320–1440px
Main grid	12 columns
Section gap	24–32px
Standard card padding	20–24px
Control height	40–44px
Main CTA height	44–48px
Card corner radius	12–16px
Button radius	8–10px
Border thickness	1px

Use an 8px spacing system with 4px increments for tighter areas.

Visually, cards should have restrained borders and almost invisible shadows. The premium feeling should come from alignment, readable content, and high-quality states rather than dramatic effects.
D. Component styling rules
Buttons
Start practice View detailsLearn more
One dominant action per section. Secondary actions remain quieter.

Progress controls


62%

Always pair progress bars with actual numbers or a meaningful milestone.

Content cards
SSC Grade D · English

Dictation practice • 80 WPM • 10 minutes
Example practice card

Begin 


One clear title, a few meaningful attributes, and an obvious action.

All components must support normal, hover, active, keyboard-focus, disabled, loading, error, and success states as applicable. Don't design only the default state.
4. Information architecture — reorganize the entire platform
The sidebar is one of the most important parts of this product because students may open it every day for months.

I would reorganize it around students' tasks, not around how the application was technically built.
Proposed sidebar

stenoflow


Dashboard


LEARN & PRACTICEDictation Library

Typing Practice

Exam Simulator

My Practice Plan



MY PROGRESSAnalytics

Mistakes & Drills

Practice History



RESOURCESStudy Materials

Community

Help & Support




My profile

Exam settings & account



Proposed sidebar information hierarchy—not a screenshot of the current application.Important changes:
1. Keep the most frequently used activities in the upper section.
2. Show only one active navigation item at a time.
3. Use consistent icon style, stroke width, and placement.
4. Remember collapsed/expanded navigation preferences.
5. Keep the primary navigation usable without excessive sidebar scrolling.
6. Move subscription management into the profile or pricing area.
7. Don't create three separate destinations if a clear tabbed experience would work better.
8. On compact screens, use a collapsible sidebar or task-focused navigation.
The information architecture should be validated with actual learners: terminology familiar to developers may not match terminology students expect. 
NN/G+1

5. Dashboard redesign — the most important screen
The dashboard should become the student's personal preparation headquarters.

Right now, the first impression is dominated by empty metrics. Instead, your dashboard should answer these questions within approximately five seconds:
- What should I practice today?
- Where did I stop last time?
- Am I improving?
- How close am I to my practice target?
Recommended dashboard structure
DASHBOARD
Ready for today's practice?
Your preparation starts here.


Continue your preparation

SSC Grade D · English


Dictation Practice

80 WPM · 10 minutes

Start practice 

Typing speed
62 WPM
Example


Accuracy
96.4%
Example


Practice goal
20 min
Example



Your learning path

View all 

01

Practice weak keys

5-minute drill


02

Complete a dictation

10-minute practice


03

Review your mistakes

Personalized feedback



Illustrative dashboard component preview. Statistics are sample values, not measured StenoFlow performance.
Exact dashboard component recommendations
Section	Information	Behavior
Welcome area	Greeting + preparation context	Changes for new/returning student
Continue learning	Last lesson or unfinished dictation	Resume with one click
Daily practice	Personalized recommended exercise	Directly launches exercise
Goal tracker	Minutes completed and target	Updates after valid sessions
Performance summary	Speed and accuracy	Shows meaningful comparable history
Learning journey	Upcoming lessons or practice tasks	Clearly identifies next step
Improvement insights	Frequently repeated errors	Opens targeted drills
Recent attempts	Last 3 sessions	Opens results
Exam practice	Appropriate mock test	Uses chosen exam profile

The hierarchy matters. The first visible part of the page should emphasize practice, not reports.
Crucial: design two different dashboard states
New learner: Don't display four large zeros. Display a welcoming setup:
Choose your target exam and complete a short baseline exercise. We'll use it to suggest where to start.

Show three steps: choose exam, select language/layout, take baseline test.

Returning learner: Show continue practice, last completed performance, today's recommendation, and recent progress.

Nielsen Norman Group specifically identifies thoughtfully designed empty states as a way to improve product comprehension and help users take action. 
NN/G


Also, avoid using a single ambiguous "Current speed" number for everything. Typing speed, dictation speed, and transcription accuracy measure different activities and should have separate labels.

6. Onboarding — make the first session effortless
The first experience shouldn't demand ten profile fields and account creation before a student can try your product.

Aim for a first useful practice session with minimal setup.
1. Choose your exam
   
   SSC Grade C, SSC Grade D, High Court, AIIMS, or custom preparation.
2. Choose your language and keyboard layout
   
   English QWERTY, Hindi Inscript, Remington GAIL, or other supported options.
3. Choose your level
   
   Beginner, practicing regularly, or preparing for the final skill test. Optionally enter current WPM.
4. Start a baseline exercise
   
   A short typing exercise or dictation. Provide the option to skip assessment and explore.
5. Present the next step
   
   Show a starting recommendation using actual baseline performance and the chosen exam.

After this, remember the user's preferences throughout the product. Don't make them select Hindi, exam type, and speed every time.

Allow a guest practice session where feasible, then invite the student to create an account to sync and preserve progress. Be transparent if guest results aren't saved permanently.
7. Typing practice — redesign your second screenshot
This is where I would make the largest functional improvement after the dashboard.

Your current typing course emphasizes the keyboard illustration before the active learning experience. The student should instead see:
1. What this lesson teaches.
2. What they need to type.
3. How they are performing.
4. What comes next.
Recommended lesson layout
TYPING COURSE / HOME ROW
Lesson 01 — Index fingers
Learn the F and J keys · Beginner


Target: 95% accuracy

About 3 minutes


Exercise progress

0 / 4 drills



TYPE THE CHARACTERS BELOW
f j f j j f f j
Start typing here...

Focus on accuracy first

Keyboard help 


Previous lessonStart lesson 

Lesson preview. The full keyboard reference should appear in a collapsible help area, rather than permanently competing with the exercise.Typing exercise interaction rules
Feature	Required behavior
Current character	Clearly identified with a subtle background or underline
Correct character	Immediate, non-disruptive feedback
Incorrect character	Visible error with readable correction
Target	Show accuracy and speed requirement before starting
Timer	Visible but not visually aggressive
Virtual keyboard	Optional assistance; highlighted relevant fingers/keys
Pause	Available in learning mode
Retry	One-click, retaining previous result separately
Completion	Show result and next recommended exercise
Exit	Warn before abandoning unsaved progress

The typing editor should not feel like an ordinary text field. It is the central interactive surface.

Use consistent spacing, distraction-free typography, a visibly focused caret, and accurate error tracking. During practice, don't force automatic scrolling or animations that interfere with typing.

Hindi typing needs special engineering attention: Unicode normalization, input-method composition, conjuncts, matras, and visible text rendering must be handled deliberately. Don't confuse a font choice with a keyboard input layout. KrutiDev and Unicode/Mangal workflows need separate, correct treatment where supported.
8. Dictation library and audio player
Stenography isn't just a typing test. Students need dictation listening, shorthand recording, transcription, and mistake analysis.

The dictation journey should have four clear stages.
1

Choose

2

Listen

3

Transcribe

4

Review


Four-stage dictation workflow, with visible progress and no unnecessary page jumping.
Stage 1 — Choose dictation
Every dictation card should show: title, exam relevance, English/Hindi, speed, approximate duration, word count, completion status, and free/premium access where relevant.

Search and filters should include exam, collection, language, WPM, duration, difficulty, previously attempted, and bookmarked.

Support familiar collections where you have the necessary content rights. Clearly label previous-year papers, original exercises, and community-uploaded material.
Stage 2 — Audio dictation
The audio interface needs a large, easy-to-use player, reliable loading behavior, clear playback status, and understandable controls.

Use a readable elapsed/total time, optional speed controls for practice, optional warm-up countdown, replay behavior, and a distraction-free full-screen mode.

In official-pattern mock tests, only offer controls permitted by the particular simulated examination rules. In normal practice mode, allow students to learn at their own pace.

When changing audio playback speed, preserve understandable speech pitch where technically possible.
Stage 3 — Transcription
Use a large writing surface with readable 16–18px text, optional font-size controls, a stable countdown, save-draft behavior, and keyboard-first operation.

Students must be able to concentrate on transcription without unrelated popups, subscription banners, or animated achievements.
Stage 4 — Review
Take students immediately to a detailed and trustworthy result, rather than a generic success modal.

Show exactly what they typed, which words differ, how the evaluation was performed, and which exercises can help them improve.

9. Exam simulator — your highest-trust feature
This area should deliberately look different from ordinary practice.

The rest of StenoFlow can be visually engaging. The exam simulator should be serious, predictable, restrained, and distraction-free.

SSC's 2026 Stenographer notice specifies ten-minute dictations at 100 WPM for Grade C and 80 WPM for Grade D, with language-specific transcription times. 
Draft Notice Steno C  D -24.4.2026.docx

SSC Stenographer Grade D

English · Exam practice


Dictation
10 min


Speed
80 WPM


Transcription
50 min



Example configuration based on the standard English Grade D rules in the SSC 2026 notice. Check applicable candidate instructions and accommodations.
Start mock examination 
Key design and trust requirements
Create separate Practice Mode and Exam Mode so students always know which rules apply.

Exam Mode should have a pre-test instruction screen, clear start confirmation, stable timer, specified restrictions, interruption handling, and a final submission confirmation consistent with the simulated rules.

The interface should identify which official notice/version its configuration follows. This matters because exam requirements can change.

For example, SSC's official September 2026 notice board lists an addendum requiring Mangal Font for Hindi typing/skill tests. 
GoI
 StenoFlow's exam-specific settings must be updated when relevant official rules change.

Never advertise an interface as an exact official replica unless the behavior has been verified against the applicable instructions.
10. Results and mistake analysis — your strongest differentiation opportunity
Students shouldn't finish a test thinking only, "I got 93%."

They should understand why they got that score and what to do next.

A full result page should have four layers.
A. Performance summary
Show accuracy, errors, relevant speed, completed duration, and the applicable practice criteria. Use changes versus comparable previous attempts, not misleading comparisons between different languages, difficulty levels, or test types.
B. Original vs transcription comparison
Present a readable comparison that distinguishes omitted words, extra words, substitutions, spelling errors, punctuation issues, and spacing issues—according to the evaluation rules selected.

Use both icons/text and colors; don't make red and green the only means of understanding an error.
C. Repeated mistake patterns
Identify patterns, such as repeated difficulty with names, punctuation, particular words, or specific typing keys.

Only show trends when sufficient data exists. Don't invent accuracy insights from a single short exercise.
D. One-click improvement action
Your next improvement

Example: You frequently miss commas and sentence endings.
Punctuation drill · 5 minutes
Practice now

An accurate scoring engine matters more than an attractive score animation. Define and publish how your product calculates WPM, omissions, substitutions, punctuation penalties, normalization, and the resulting percentage. Typing WPM and shorthand dictation WPM must not be presented as interchangeable.
11. Personal practice plans and habit formation
I would introduce a feature called My Practice Plan.

Instead of forcing students to search a huge library every day, offer a short, useful sequence based on their goal and weak areas.

For example, a student might see a 20-minute plan containing warm-up typing, a short dictation, and targeted mistake practice.

Use a recommendation engine based initially on simple, transparent rules. You do not need AI to deliver useful recommendations.

Research on learning techniques finds strong support for practice testing and distributed practice, providing a better educational foundation than merely increasing time spent in the app. 
Sage Journals

Motivation system
I recommend five restrained motivators:
Mechanism	How StenoFlow should use it
Daily goal	Show minutes or exercises completed
Milestones	Celebrate genuine skill improvements
Personal best	Compare fairly with previous comparable results
Practice consistency	Show streaks without punishment
Mastery progression	Unlock or recommend progressively harder exercises

Avoid making the interface feel like a children's game. Government exam aspirants are primarily seeking competence and confidence.

Don't use fake scarcity, exaggerated leaderboards, shame-based streak loss, or frequent upsell interruptions. If you add leaderboards, make participation optional and separate categories fairly by exercise difficulty and evaluation conditions.

12. Additional pages and how each should feel
Page	UX direction
Analytics	Speed and accuracy trends, selectable date range, mistake distribution, comparison of equivalent attempts, and recommendations
Mistakes & Drills	Sort by frequency or recency; correct errors with one-click exercises
Practice History	Searchable list with date, exercise, result, and resume/retry options
Study Materials	Organized PDF/library view with exam and topic filters, preview, bookmarks, and clear source labels
Saved Dictations	Collections/folders with recently opened content first
Leaderboard	Optional participation, meaningful ranking basis, anti-cheating checks, privacy controls
Subscription	Clear free vs paid benefits, renewal terms, payment history, and cancellation/refund access
Help & Support	Searchable help, first-use walkthroughs, keyboard setup guides, and real support contact
Profile & Settings	Exam, language, keyboard layout, goals, sound, theme, privacy, and accessibility preferences

Your public landing page and logged-in workspace should also have distinct purposes.

The landing page should communicate exam-specific value, demonstrate real practice screens, explain accuracy analysis, show verifiable testimonials where available, and offer an immediate free trial.

The workspace should prioritize study and avoid repeatedly marketing the product to someone already using it.
13. Responsive design — desktop and mobile need different priorities
Stenography preparation is particularly dependent on physical keyboards and extended listening/transcription sessions. Don't treat mobile as simply a smaller desktop.
Screen	Strategy
Desktop ≥1280px	Full sidebar, spacious dashboard, full typing/analysis workspace
Laptop 1024–1279px	Compact navigation and flexible content grid
Tablet 768–1023px	Collapsible sidebar, stacked practice panels
Mobile below 768px	Task-focused navigation, vertically stacked cards, large touch controls

On mobile, emphasize browsing dictations, listening, viewing results, short revision drills, study materials, and planning.

Offer typing exercises when a suitable keyboard/input method is available, but make clear that mobile touchscreen typing is not necessarily representative of computer-based skill-test performance.

A student should be able to start or continue a listening session without navigating a complex desktop-style sidebar on a phone.
14. Accessibility and focus
This is especially important for a keyboard-based education product.

Build toward WCAG 2.2 AA, including:
- At least 4.5:1 contrast for ordinary text and 3:1 for large text.
- Visibly focused interactive controls.
- Complete keyboard access without keyboard traps.
- Logical tab navigation and shortcuts that don't interfere with typing input.
- Proper labels, error descriptions, and screen-reader announcements.
- Support for text scaling, browser zoom, and reduced motion.
- Touch targets comfortably sized, preferably 44×44px, although WCAG AA's minimum target-size criterion has narrower requirements and exceptions.
These recommendations follow W3C's published WCAG guidance. 
W3C+1


Also: animations should be purposeful. Use subtle 150–200ms transitions for normal navigation and control feedback, and remove unnecessary motion from timed exercises. Provide actual progress feedback rather than decorative loading effects. 
NN/G

15. Building genuine trust
A professional education platform is trusted because its behavior is reliable, its claims are accurate, and its presentation is consistent.

For StenoFlow, that means:

Academic trust: clearly distinguish official previous-year content, practice-created content, simulated exams, and third-party materials.

Result trust: explain how evaluations work, allow the student to inspect corrections, and provide a way to report an incorrect answer key or scoring issue.

Operational trust: preserve work where possible, gracefully recover from a failed upload or interrupted session, and never silently lose typed content.

Business trust: display honest pricing, real testimonials only with permission, clear refund and support information, and transparent privacy practices.

Brand trust: use a stable logo, consistent terminology, correctly rendered Hindi text, high-quality error messages, and a professional interface without excessive advertising.

Small things matter. An inaccurate score or lost transcription can damage trust far more than a beautifully designed dashboard can restore it.

16. Implementation-ready component standards
This is the initial component inventory I would give the frontend team.
Component	Implementation requirement
App shell	Responsive navigation, header, content container
Sidebar item	Active/hover/focus states; badge only for meaningful updates
Button	Primary, secondary, text, destructive, loading, disabled
Exam selector	Searchable options with saved preference
Filter group	Multi-select, removable chips, clear all
Lesson card	Title, objective, progress, estimated time, state
Dictation card	Exam, language, WPM, length, access status
Audio player	Accessible controls, loading/error states, time display
Transcription editor	Stable input, draft recovery, focus, Unicode handling
Typing prompt	Character-level feedback without disruptive layout shifts
Timer	Clear remaining time, warnings appropriate to mode
Result card	Numeric score, definition, contextual comparison
Comparison viewer	Accessible original/typed text differences
Progress chart	Correct units, ranges, empty states, chart alternative table
Dialog	Proper focus handling, keyboard dismissal where appropriate
Toast	Short feedback, never sole source of critical information
Empty state	Explanation and next useful action
Skeleton loader	Matches final content shape
Profile dropdown	Settings, account, logout
Upgrade modal	Clear value and dismissible outside required paywalls

Build these as reusable components. Avoid separately hardcoding card styles on every page.
Suggested CSS tokens

:root {
  --brand-primary: #0F766E;
  --brand-primary-hover: #0D706A;
  --brand-dark: #0F4C5C;

  --color-info: #1D4ED8;
  --color-achievement: #B45309;
  --color-error: #B91C1C;

  --background: #F8FAFC;
  --surface: #FFFFFF;
  --surface-selected: #E7F5F1;

  --text-primary: #0F172A;
  --text-secondary: #475569;
  --border-default: #E2E8F0;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;

  --sidebar-width: 248px;
  --header-height: 64px;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
}



These colors and dimensions should be implemented as global tokens so changes propagate consistently through your application.
17. The redesign roadmap — what to build first
I would not redesign every page simultaneously. That often creates attractive but inconsistent products.

Phase 1 — Visual foundation and navigation

Finalize brand palette, typography, spacing, buttons, cards, sidebar, top bar, responsiveness, empty states, and basic accessibility. Create reusable design components.




Phase 2 — The core learning journey

Redesign onboarding, dashboard, typing lessons, dictation selection, audio player, transcription, results, and mistake analysis. Test end-to-end sessions.




Phase 3 — Retention and refinement

Add personalized plans, deeper analytics, consistent progress tracking, saved practice, optional community features, and contextual premium experiences.



18. How to measure whether the redesign works
Don't judge the result only by visual appearance or session length. Test whether students can successfully prepare.

Use these measures:
Metric	What it tells you
Time to first practice	How quickly new students get started
First-session completion rate	Whether the exercise is understandable
Successful task rate	Whether users can find and finish key tasks
Return practice rate	Whether the platform delivers recurring value
Practice completion trend	Whether routines are sustainable
Comparable accuracy improvement	Whether learners are improving
Mistake-drill completion	Whether feedback leads to corrective practice
Exam simulation completion	Whether students can handle full test workflows
Support tickets per activity	Where confusing features remain

As a testing plan, recruit learners from at least three groups: beginners, intermediate students, and exam-ready students. Include both English and Hindi candidates.

Ask participants to independently find an SSC Grade D dictation, start a lesson, finish a mock, review mistakes, and resume their last session. Observe their actual behavior rather than explaining the interface to them.

Also conduct a separate keyboard and accessibility audit.

Final product-design direction
StenoFlow should have three distinct experiential modes:

Learning Mode — supportive and motivating

Clear lessons, approachable explanations, visible progress, and helpful feedback. Use the full StenoFlow visual identity.



Practice Mode — focused and efficient

Large interaction areas, dependable audio and text tools, minimal distractions, and specific performance feedback.



Exam Mode — realistic and serious

Minimal decoration, verifiable rules, accurate timing, stable keyboard behavior, and transparent evaluation.



This is the distinction I would emphasize above everything else: the dashboard should motivate, the practice environment should disappear into the background, and the exam simulator should build familiarity with the real assessment.

Your existing StenoFlow screenshots show enough structural foundation that I would recommend a systematic redesign instead of restarting the product from scratch.

The most valuable next design deliverable is a complete desktop dashboard redesign, followed by the typing lesson and exam simulator, using one shared component system. Those three screens will establish nearly every important visual and interaction rule for the remaining platform.