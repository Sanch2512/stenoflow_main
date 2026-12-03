'use client';

import {useEffect,useMemo,useRef,useState,type KeyboardEvent as ReactKeyboardEvent,type ReactNode} from 'react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {ArrowRight,BarChart3,Bell,BookOpen,ChevronDown,ChevronLeft,ChevronRight,Clock3,CreditCard,FileText,Folder,GraduationCap,Headphones,Home,Keyboard,Menu,Moon,Search,Settings,Shield,Sparkles,Sun,Target,Trophy,UserRound,X,Zap,type LucideIcon} from 'lucide-react';
import {Brand} from './brand';
import {ProgressProvider,useProgress} from '@/lib/store';
import {dictations} from '@/lib/data';
import {typingLessons} from '@/features/typing/curriculum';
import {courseUrl} from '@/features/typing/course-config';
import {studyResources} from '@/features/learning/resources';
import ReminderEffect from './reminder-effect';
import AccountControl from './account-control';

type NavItem={
  id:string;
  label:string;
  href:string;
  Icon:LucideIcon;
  children?:NavItem[];
};

type NavSection={
  id:string;
  label:string;
  items:NavItem[];
};

const dashboardItem:NavItem={id:'dashboard',label:'Dashboard',href:'/app/dashboard',Icon:Home};

const navigationSections:NavSection[]=[
  {
    id:'learn',
    label:'LEARN & PRACTICE',
    items:[
      {
        id:'library',
        label:'Dictation Library',
        href:'/app/library',
        Icon:Headphones,
        children:[
          {id:'dictations',label:'English Dictations',href:'/app/dictations',Icon:FileText},
          {id:'folders',label:'Saved Dictations',href:'/app/folders',Icon:Folder},
          {id:'magazines',label:'Magazines',href:'/app/magazines',Icon:BookOpen},
        ],
      },
      {
        id:'typing',
        label:'Typing Practice',
        href:'/app/typing',
        Icon:Keyboard,
        children:[
          {id:'lessons',label:'Typing Lessons',href:'/app/lessons',Icon:GraduationCap},
        ],
      },
      {id:'exams',label:'Exam Simulator',href:'/app/exams',Icon:Target},
      {id:'study-plan',label:'My Practice Plan',href:'/app/study-plan',Icon:Clock3},
    ],
  },
  {
    id:'progress',
    label:'MY PROGRESS',
    items:[
      {
        id:'analytics',
        label:'Analytics',
        href:'/app/analytics',
        Icon:BarChart3,
        children:[
          {id:'practice-history',label:'Practice History',href:'/app/analytics',Icon:Clock3},
        ],
      },
      {
        id:'mistakes',
        label:'Mistakes & Drills',
        href:'/app/mistakes',
        Icon:Shield,
        children:[
          {id:'spellings',label:'My Spellings',href:'/app/spellings',Icon:BookOpen},
          {id:'drills',label:'My Drills',href:'/app/drills',Icon:Zap},
        ],
      },
    ],
  },
  {
    id:'resources',
    label:'RESOURCES',
    items:[
      {id:'resources',label:'Study Materials',href:'/app/resources',Icon:BookOpen},
      {
        id:'leaderboard',
        label:'Community',
        href:'/app/leaderboard',
        Icon:Trophy,
        children:[
          {id:'achievements',label:'Achievements',href:'/app/achievements',Icon:Sparkles},
          {id:'coach',label:'Steno Coach',href:'/app/coach',Icon:ArrowRight},
        ],
      },
    ],
  },
  {
    id:'account',
    label:'ACCOUNT',
    items:[
      {
        id:'profile',
        label:'My Profile',
        href:'/app/profile',
        Icon:UserRound,
        children:[
          {id:'profile-settings',label:'Settings',href:'/app/profile',Icon:Settings},
        ],
      },
      {id:'subscription',label:'Plans & Pricing',href:'/pricing',Icon:CreditCard},
    ],
  },
];

const mobileItems:NavItem[]=[
  dashboardItem,
  {id:'library',label:'Practice',href:'/app/library',Icon:Headphones},
  {id:'typing',label:'Typing',href:'/app/typing',Icon:Keyboard},
  {id:'exams',label:'Exams',href:'/app/exams',Icon:Target},
  {id:'analytics',label:'Progress',href:'/app/analytics',Icon:BarChart3},
];

const routeLabels:Record<string,string>={
  dashboard:'Dashboard',
  library:'Dictation Library',
  typing:'Typing Practice',
  practice:'Practice Studio',
  analytics:'Analytics',
  exams:'Exam Simulator',
  lessons:'Typing Lessons',
  drills:'My Drills',
  mistakes:'Mistakes & Drills',
  spellings:'My Spellings',
  resources:'Study Materials',
  folders:'Saved Dictations',
  dictations:'English Dictations',
  magazines:'Magazines',
  leaderboard:'Community',
  achievements:'Achievements',
  coach:'Steno Coach',
  'study-plan':'My Practice Plan',
  profile:'My Profile',
  notifications:'Notifications',
  admin:'Administration',
};

const disclosureForRoute:Record<string,string>={
  library:'library',
  practice:'library',
  dictations:'library',
  folders:'library',
  magazines:'library',
  typing:'typing',
  lessons:'typing',
  analytics:'analytics',
  mistakes:'mistakes',
  spellings:'mistakes',
  drills:'mistakes',
  leaderboard:'leaderboard',
  achievements:'leaderboard',
  coach:'leaderboard',
  profile:'profile',
};

const allPageCommands=[
  {href:dashboardItem.href,label:dashboardItem.label,group:'Page'},
  ...navigationSections.flatMap(section=>section.items.flatMap(item=>[
    {href:item.href,label:item.label,group:section.label},
    ...(item.children??[]).map(child=>({href:child.href,label:child.label,group:section.label})),
  ])),
];

function ShellInner({children}:{children:ReactNode}){
  const pathname=usePathname();
  const section=pathname.split('/')[2]||'dashboard';
  const {state}=useProgress();
  const [dark,setDark]=useState(false);
  const [menu,setMenu]=useState(false);
  const [command,setCommand]=useState(false);
  const [query,setQuery]=useState('');
  const [sidebarCollapsed,setSidebarCollapsed]=useState(false);
  const [sidebarPreferenceReady,setSidebarPreferenceReady]=useState(false);
  const [openGroups,setOpenGroups]=useState<Record<string,boolean>>({});
  const [groupPreferenceReady,setGroupPreferenceReady]=useState(false);
  const [activeRouteGroupCollapsed,setActiveRouteGroupCollapsed]=useState(false);
  const sidebarRef=useRef<HTMLElement>(null);
  const menuButtonRef=useRef<HTMLButtonElement>(null);
  const searchButtonRef=useRef<HTMLButtonElement>(null);
  const commandDialogRef=useRef<HTMLDivElement>(null);

  useEffect(()=>{
    setDark(localStorage.getItem('stenoflow.theme')==='dark');
  },[]);

  useEffect(()=>{
    localStorage.setItem('stenoflow.theme',dark?'dark':'light');
  },[dark]);

  useEffect(()=>{
    const saved=localStorage.getItem('stenoflow.sidebar-collapsed');
    setSidebarCollapsed(saved===null?window.innerWidth>1023&&window.innerWidth<=1279:saved==='true');
    setSidebarPreferenceReady(true);
  },[]);

  useEffect(()=>{
    if(sidebarPreferenceReady)localStorage.setItem('stenoflow.sidebar-collapsed',String(sidebarCollapsed));
  },[sidebarCollapsed,sidebarPreferenceReady]);

  useEffect(()=>{
    const saved=localStorage.getItem('stenoflow.sidebar-groups');
    const validIds=['library','typing','analytics','mistakes','leaderboard','profile'];
    let savedGroups:Record<string,boolean>={};
    if(saved){
      try{
        const parsed:unknown=JSON.parse(saved);
        if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed)){
          savedGroups=Object.fromEntries(
            Object.entries(parsed).filter(([id,value])=>validIds.includes(id)&&typeof value==='boolean'),
          );
        }
      }catch{
        savedGroups=Object.fromEntries(saved.split(',').filter(id=>validIds.includes(id)).map(id=>[id,true]));
      }
    }
    setOpenGroups(savedGroups);
    setGroupPreferenceReady(true);
  },[]);

  useEffect(()=>{
    if(!groupPreferenceReady)return;
    localStorage.setItem('stenoflow.sidebar-groups',JSON.stringify(openGroups));
  },[openGroups,groupPreferenceReady]);

  useEffect(()=>{
    setMenu(false);
    setActiveRouteGroupCollapsed(false);
  },[pathname]);

  useEffect(()=>{
    if(!menu)return;
    const previousOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=previousOverflow;};
  },[menu]);

  useEffect(()=>{
    if(menu)sidebarRef.current?.querySelector<HTMLElement>('.nav-item')?.focus();
  },[menu]);

  useEffect(()=>{
    const handler=(event:globalThis.KeyboardEvent)=>{
      const target=event.target;
      const isEditing=target instanceof HTMLElement&&(target.isContentEditable||target.matches('input,textarea,select'));
      if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'&&!isEditing){
        event.preventDefault();
        if(command){
          setCommand(false);
          searchButtonRef.current?.focus();
        }else{
          setMenu(false);
          setCommand(true);
        }
      }
      if(event.key==='Escape'){
        if(command){
          event.preventDefault();
          setCommand(false);
          searchButtonRef.current?.focus();
        }else if(menu){
          event.preventDefault();
          setMenu(false);
          menuButtonRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown',handler);
    return ()=>window.removeEventListener('keydown',handler);
  },[command,menu]);

  const commands=useMemo(()=>{
    const weakWords=Array.from(new Set(state.attempts.flatMap(attempt=>attempt.mistakes.map(mistake=>mistake.expected)).filter(Boolean))).slice(0,40);
    return [
      ...allPageCommands,
      ...[...dictations,...state.customDictations].map(dictation=>({href:`/app/practice?id=${encodeURIComponent(dictation.id)}`,label:dictation.title,group:'Dictation'})),
      ...typingLessons.map(lesson=>({href:courseUrl(lesson.layoutId,lesson.id),label:lesson.title,group:'Lesson'})),
      ...studyResources.map(resource=>({href:'/app/resources',label:resource.title,group:'Study material'})),
      ...weakWords.map(word=>({href:'/app/mistakes',label:word,group:'Weak word'})),
    ].filter(item=>item.label.toLowerCase().includes(query.toLowerCase())).slice(0,12);
  },[query,state.customDictations,state.attempts]);

  function isItemActive(item:NavItem){
    if(item.id==='practice-history'||item.id==='profile-settings')return false;
    if(item.id==='analytics'||item.id==='profile')return section===item.id;
    const route=item.href.split(/[?#]/)[0].split('/')[2];
    if(route==='library'&&section==='practice')return true;
    return route===section&&item.href.startsWith('/app/');
  }

  function isMobileItemActive(item:NavItem){
    if(item.id==='library')return ['library','practice','dictations','folders','magazines'].includes(section);
    if(item.id==='typing')return ['typing','lessons'].includes(section);
    if(item.id==='analytics')return ['analytics','mistakes','spellings','drills'].includes(section);
    return isItemActive(item);
  }

  function closeMenuForNavigation(){
    if(!menu)return;
    setMenu(false);
    menuButtonRef.current?.focus();
  }

  function closeSearch(){
    setCommand(false);
    searchButtonRef.current?.focus();
  }

  function renderItem(item:NavItem,depth=0):ReactNode{
    const active=isItemActive(item);
    const activeRouteGroup=groupPreferenceReady&&disclosureForRoute[section]===item.id;
    const expanded=Boolean(item.children?.length&&(activeRouteGroup?!activeRouteGroupCollapsed:openGroups[item.id])&&!sidebarCollapsed);
    const Icon=item.Icon;
    return <div className={`nav-entry ${depth?'nav-entry-nested':''}`} key={item.id}>
      <div className="nav-item-row">
        <Link
          href={item.href}
          className={`nav-item ${depth?'nav-subitem':''} ${active?'active':''}`}
          aria-label={item.label}
          aria-current={active?'page':undefined}
          title={sidebarCollapsed?item.label:undefined}
          onClick={closeMenuForNavigation}
        >
          <Icon size={18} aria-hidden="true"/>
          <span className="nav-item-label">{item.label}</span>
        </Link>
        {item.children?.length?<button
          type="button"
          className="nav-disclosure"
          aria-label={`${sidebarCollapsed?'Open':expanded?'Collapse':'Expand'} ${item.label} links`}
          aria-expanded={expanded}
          aria-controls={`nav-children-${item.id}`}
          title={`${sidebarCollapsed?'Open':expanded?'Collapse':'Expand'} ${item.label} links`}
          onClick={()=>{
            if(sidebarCollapsed){
              setSidebarCollapsed(false);
              setOpenGroups(current=>({...current,[item.id]:true}));
              setActiveRouteGroupCollapsed(false);
            }else if(activeRouteGroup){
              setActiveRouteGroupCollapsed(current=>!current);
            }else{
              setOpenGroups(current=>({...current,[item.id]:!expanded}));
            }
          }}
        ><ChevronDown size={15} aria-hidden="true"/></button>:null}
      </div>
      {item.children?.length?<div className="nav-submenu" id={`nav-children-${item.id}`} hidden={!expanded}>
        {item.children.map(child=>renderItem(child,depth+1))}
      </div>:null}
    </div>;
  }

  function handleSidebarKeyDown(event:ReactKeyboardEvent<HTMLElement>){
    if(!menu||event.key!=='Tab')return;
    const focusable=Array.from(sidebarRef.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled])')??[])
      .filter(element=>element.getClientRects().length>0);
    if(!focusable.length)return;
    const first=focusable[0];
    const last=focusable[focusable.length-1];
    if(event.shiftKey&&document.activeElement===first){
      event.preventDefault();
      last.focus();
    }else if(!event.shiftKey&&document.activeElement===last){
      event.preventDefault();
      first.focus();
    }
  }

  function handleCommandKeyDown(event:ReactKeyboardEvent<HTMLDivElement>){
    if(event.key!=='Tab')return;
    const focusable=Array.from(commandDialogRef.current?.querySelectorAll<HTMLElement>('input:not([disabled]),a[href],button:not([disabled])')??[])
      .filter(element=>element.getClientRects().length>0);
    if(!focusable.length)return;
    const first=focusable[0];
    const last=focusable[focusable.length-1];
    if(event.shiftKey&&document.activeElement===first){
      event.preventDefault();
      last.focus();
    }else if(!event.shiftKey&&document.activeElement===last){
      event.preventDefault();
      first.focus();
    }
  }

  const rootClass=['app-theme',dark?'dark':'',sidebarCollapsed?'sidebar-collapsed':'',menu?'mobile-menu-open':''].filter(Boolean).join(' ');

  return <div className={rootClass}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    {menu?<button className="sidebar-scrim" aria-label="Close navigation" tabIndex={-1} onClick={()=>{setMenu(false);menuButtonRef.current?.focus();}}/>:null}
    <aside
      ref={sidebarRef}
      id="app-sidebar"
      className={`app-sidebar ${menu?'mobile-open':''}`}
      role={menu?'dialog':undefined}
      aria-modal={menu||undefined}
      aria-label="Primary navigation"
      onKeyDown={handleSidebarKeyDown}
    >
      <div className="sidebar-header">
        <Brand/>
        <button
          type="button"
          className="sidebar-collapse-button"
          aria-label={sidebarCollapsed?'Expand sidebar':'Collapse sidebar'}
          aria-expanded={!sidebarCollapsed}
          aria-controls="app-sidebar"
          title={sidebarCollapsed?'Expand sidebar':'Collapse sidebar'}
          onClick={()=>setSidebarCollapsed(current=>!current)}
        ><ChevronLeft size={18} aria-hidden="true"/></button>
      </div>
      <nav className="sidebar-nav" aria-label="Student navigation">
        {renderItem(dashboardItem)}
        {navigationSections.map(sectionGroup=><section className="nav-section" key={sectionGroup.id} aria-label={sectionGroup.label}>
          <div className="nav-section-label">{sectionGroup.label}</div>
          {sectionGroup.items.map(item=>renderItem(item))}
        </section>)}
      </nav>
    </aside>
    <div className="app-main">
      <header className="app-topbar">
        <button
          ref={menuButtonRef}
          type="button"
          className="icon-button mobile-menu-button"
          aria-label="Open navigation"
          aria-expanded={menu}
          aria-controls="app-sidebar"
          onClick={()=>setMenu(true)}
        ><Menu size={21} aria-hidden="true"/></button>
        <div className="breadcrumb"><span>Workspace</span><ChevronRight size={13}/><strong>{routeLabels[section]||'Workspace'}</strong></div>
        <div className="topbar-actions">
          <button ref={searchButtonRef} type="button" className="search-trigger" onClick={()=>setCommand(true)} aria-label="Search workspace">
            <Search size={16}/><span>Search anything</span><kbd>Ctrl K</kbd>
          </button>
          <span className="topbar-divider"/>
          <button type="button" className="icon-button" aria-label={dark?'Use light theme':'Use dark theme'} onClick={()=>setDark(current=>!current)}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button>
          <Link href="/app/notifications" className="icon-button" aria-label="Notifications"><Bell size={18}/></Link>
          <AccountControl/>
        </div>
      </header>
      <main id="main-content" className="app-content" tabIndex={-1}>
        {children}
        <div className="app-footer"><span>StenoFlow · One session closer.</span><span>Built for focused preparation</span></div>
      </main>
    </div>
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {mobileItems.map(item=>{
        const active=isMobileItemActive(item);
        const Icon=item.Icon;
        return <Link key={item.id} href={item.href} className={active?'active':''} aria-current={active?'page':undefined}>
          <Icon size={19} aria-hidden="true"/><span>{item.label}</span>
        </Link>;
      })}
    </nav>
    {command?<>
      <button className="dialog-overlay" aria-label="Close search" tabIndex={-1} onClick={closeSearch}/>
      <div ref={commandDialogRef} className="command-dialog" role="dialog" aria-modal="true" aria-labelledby="workspace-search-title" onKeyDown={handleCommandKeyDown}>
        <div className="command-dialog-heading"><h2 id="workspace-search-title">Jump to anything</h2><button type="button" className="icon-button" aria-label="Close search" onClick={closeSearch}><X size={18}/></button></div>
        <input autoFocus aria-label="Search workspace" className="command-input" placeholder="Search dictations or pages…" value={query} onChange={event=>setQuery(event.target.value)}/>
        <div className="command-results" aria-live="polite">
          {commands.map(item=><Link key={`${item.href}-${item.label}`} href={item.href} onClick={()=>setCommand(false)}>{item.label}<span>{item.group} ↗</span></Link>)}
          {commands.length===0&&<p>No results for “{query}”.</p>}
        </div>
      </div>
    </>:null}
  </div>;
}

export default function AppShell({children}:{children:ReactNode}){
  return <ProgressProvider><ReminderEffect/><ShellInner>{children}</ShellInner></ProgressProvider>;
}
