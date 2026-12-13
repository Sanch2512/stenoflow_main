'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Bookmark, ChevronRight, Download, Search, X, LayoutGrid, BookOpen, Sparkles } from 'lucide-react';
import { magazines, magazineFolders } from '@/lib/magazines';
import dynamic from 'next/dynamic';
import './magazines.css';

const ReaderView = dynamic(() => import('./reader-view'), { ssr: false });

function formatAddedDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : `${date.getUTCMonth() + 1}/${date.getUTCDate()}/${date.getUTCFullYear()}`;
}

export default function MagazinesView({ folderId, magazineId }: { folderId?: string, magazineId?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  
  if (magazineId) {
    const issue = magazines.find(m => m.id === magazineId);
    if (!issue) return <div className="learning-empty"><h2>Magazine not found</h2><button className="btn btn-primary" onClick={() => router.push('/app/magazines')}>Back to Library</button></div>;
    return <ReaderView issue={issue} onClose={() => router.push(folderId ? `/app/magazines?folder=${folderId}` : '/app/magazines')} />;
  }

  if (folderId) {
    const folder = magazineFolders.find(f => f.id === folderId);
    if (!folder) return <div className="learning-empty"><h2>Folder not found</h2><button className="btn btn-primary" onClick={() => router.push('/app/magazines')}>Back to Library</button></div>;
    
    const issues = magazines.filter(m => m.folderId === folderId);
    const filteredIssues = issues.filter(m => m.title.toLowerCase().includes(query.toLowerCase()));

    return (
      <div className="magazine-root">
        <div className="magazine-header">
          <Link href="/app/magazines" className="practice-back" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--muted)', textDecoration: 'none', marginBottom: '1rem' }}><ArrowLeft size={16}/> Back to Magazine Library</Link>
          <div className="magazine-header-copy"><h1>{folder.name}</h1><p>{folder.description}</p></div>
          <svg className="magazine-header-art" viewBox="0 0 150 96" role="img" aria-label="Magazine publications">
            <rect x="26" y="10" width="62" height="76" rx="7" fill="#eef2ff" stroke="#9aa9d2"/>
            <rect x="38" y="22" width="38" height="6" rx="3" fill="#4f46e5" opacity=".7"/>
            <rect x="38" y="35" width="28" height="4" rx="2" fill="#1d4ed8" opacity=".32"/>
            <rect x="70" y="18" width="58" height="68" rx="7" fill="#172554"/>
            <rect x="82" y="30" width="34" height="5" rx="2" fill="#c4b5fd"/>
            <rect x="82" y="43" width="24" height="4" rx="2" fill="#fff" opacity=".62"/>
          </svg>
        </div>
        
        <div className="magazine-toolbar">
          <label className="magazine-search">
            <Search size={16} color="var(--muted)"/>
            <input placeholder="Search this collection..." value={query} onChange={e => setQuery(e.target.value)}/>
            {query && <button className="icon-btn" style={{border: 'none', background: 'transparent'}} onClick={() => setQuery('')}><X size={14}/></button>}
          </label>
        </div>

        <div className="magazine-grid issue-grid">
          {filteredIssues.map(issue => (
            <div key={issue.id} className="issue-card">
              <div className="issue-cover">
                <span className="issue-cover-title">{issue.title}</span>
                <div className="issue-cover-meta">
                  <span>{issue.month} {issue.year}</span>
                  <span>{issue.category}</span>
                </div>
              </div>
              <div className="issue-content">
                <h3>{issue.title}</h3>
                <div className="issue-details">
                  <span>{issue.pages} Pages</span>
                  <span>Added: {formatAddedDate(issue.addedAt)}</span>
                </div>
                <div className="issue-actions">
                  <Link href={`/app/magazines?folder=${folderId}&id=${issue.id}`} className="learning-primary">Read Now</Link>
                  <button className="icon-btn" aria-label="Bookmark"><Bookmark size={16}/></button>
                  <a href={issue.pdfUrl} download className="icon-btn" aria-label="Download PDF"><Download size={16}/></a>
                </div>
              </div>
            </div>
          ))}
          {filteredIssues.length === 0 && <p>No issues match your search.</p>}
        </div>
      </div>
    );
  }

  const categories = ['All', ...Array.from(new Set(magazineFolders.map(f => f.category)))];
  
  const filteredFolders = magazineFolders.filter(f => {
    if (category !== 'All' && f.category !== category) return false;
    if (query && !f.name.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="magazine-root">
      <div className="magazine-header">
        <span className="magazine-eyebrow">READING LIBRARY</span>
        <h1>Magazine Collections</h1>
        <p>Browse progressive publications and practice issues in a focused reading library.</p>
      </div>

      <div className="magazine-toolbar">
        <label className="magazine-search">
          <Search size={16} color="var(--muted)"/>
          <input placeholder="Search folders, magazines, issues..." value={query} onChange={e => setQuery(e.target.value)}/>
          {query && <button className="icon-btn" style={{border: 'none', background: 'transparent'}} onClick={() => setQuery('')}><X size={14}/></button>}
        </label>
        <select value={category} onChange={e => setCategory(e.target.value)}>
          {categories.map(c => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
        </select>
      </div>

      <div>
        <h2 className="magazine-section-title"><LayoutGrid size={20}/> Folders</h2>
        <div className="magazine-grid issue-grid">
          {filteredFolders.map(folder => (
            <Link key={folder.id} href={`/app/magazines?folder=${folder.id}`} className="folder-card">
              <div className={`publication-art publication-${folder.category.toLowerCase()}`} aria-hidden="true">
                <span>{folder.year}</span>
                <i></i><i></i><i></i>
              </div>
              <h3>{folder.name}</h3>
              <div className="folder-meta">
                <span>{magazines.filter(issue => issue.folderId === folder.id).length} loaded issues</span>
                <span>•</span>
                <span>{folder.year}</span>
              </div>
              <ChevronRight className="folder-arrow" size={20}/>
            </Link>
          ))}
          {filteredFolders.length === 0 && <p>No folders match your search.</p>}
        </div>
      </div>

      <div>
        <h2 className="magazine-section-title"><Sparkles size={20}/> Recently Added Issues</h2>
        <div className="magazine-grid">
          {magazines.slice(0, 4).map(issue => (
            <div key={issue.id} className="issue-card">
              <div className="issue-cover issue-cover-wide">
                <span className="issue-cover-title">{issue.title}</span>
                <div className="issue-cover-meta">
                  <span>{issue.month} {issue.year}</span>
                </div>
              </div>
              <div className="issue-content">
                <h3>{issue.title}</h3>
                <div className="issue-details">
                  <span>{issue.category} • {issue.month} {issue.year}</span>
                </div>
                <div className="issue-actions">
                  <Link href={`/app/magazines?id=${issue.id}`} className="btn btn-primary" style={{width: '100%'}}>Read</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
