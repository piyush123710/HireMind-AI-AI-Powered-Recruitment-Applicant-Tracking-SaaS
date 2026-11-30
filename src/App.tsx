import React, { useState, useEffect } from 'react';
import { 
  Users, Briefcase, Sparkles, Search, Filter, Plus, ChevronRight, 
  CheckCircle2, AlertCircle, Clock, Database, Server, HardDrive, 
  GitBranch, Cpu, MessageSquare, Award, BookOpen, ExternalLink, 
  Settings, Moon, Sun, ArrowUpDown, Trash2, Check, X, Shield, RefreshCw
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'candidates' | 'pipeline' | 'jobs' | 'rag' | 'stack'>('pipeline');
  const [candidates, setCandidates] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [stackStats, setStackStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Search & Filter state for candidates
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('All');
  const [minMatchScore, setMinMatchScore] = useState(0);
  const [selectedStage, setSelectedStage] = useState('All');
  const [selectedSkill, setSelectedSkill] = useState('All');

  // Modals & Drawers
  const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null);
  const [isScreening, setIsScreening] = useState(false);
  const [screeningResult, setScreeningResult] = useState<any | null>(null);
  const [isAddingCandidate, setIsAddingCandidate] = useState(false);
  const [isAddingJob, setIsAddingJob] = useState(false);

  // RAG Chat state
  const [ragQuery, setRagQuery] = useState('');
  const [ragChatHistory, setRagChatHistory] = useState<Array<{sender: string, text: string}>>([
    { sender: 'ai', text: 'Hello! I am your HireMind AI recruitment assistant. Ask me anything about our 500+ candidate profiles, such as "Which candidates have Kubernetes and AWS experience?" or "Summarize Piyush Nagbansi\'s leadership experience."' }
  ]);
  const [ragLoading, setRagLoading] = useState(false);

  // Interview Questions state
  const [interviewQuestions, setInterviewQuestions] = useState<any[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // New Candidate form
  const [newCandForm, setNewCandForm] = useState({
    name: '', email: '', phone: '', location: '', role: 'Senior Full-Stack Engineer (MERN)',
    experienceYears: 4, skills: 'MongoDB, Express, React, Node, AWS', resumeText: ''
  });

  // New Job form
  const [newJobForm, setNewJobForm] = useState({
    title: '', department: 'Engineering', location: 'Remote', salary: '$150k - $200k',
    description: '', requirements: 'Node.js, React, MongoDB, AWS'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [candRes, jobRes, statsRes] = await Promise.all([
        fetch('/api/candidates'),
        fetch('/api/jobs'),
        fetch('/api/system/stats')
      ]);
      const candData = await candRes.json();
      const jobData = await jobRes.json();
      const statsData = await statsRes.json();
      setCandidates(candData);
      setJobs(jobData);
      setStackStats(statsData);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStageChange = async (candidateId: string, newStage: string) => {
    try {
      const res = await fetch(`/api/candidates/${candidateId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: newStage })
      });
      if (res.ok) {
        const updated = await res.json();
        setCandidates(candidates.map(c => c.id === candidateId ? updated : c));
        if (selectedCandidate && selectedCandidate.id === candidateId) {
          setSelectedCandidate(updated);
        }
      }
    } catch (err) {
      console.error('Failed to update stage:', err);
    }
  };

  const handleRunAiScreening = async (candidate: any) => {
    try {
      setIsScreening(true);
      setScreeningResult(null);
      const matchedJob = jobs.find(j => j.title === candidate.role) || jobs[0];
      const res = await fetch('/api/ai/screen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId: candidate.id,
          resumeText: candidate.resumeText || candidate.summary,
          jobTitle: candidate.role,
          jobRequirements: matchedJob?.requirements || []
        })
      });
      const data = await res.json();
      setScreeningResult(data);
      // refresh candidate list
      fetchData();
    } catch (err) {
      console.error('AI Screening error:', err);
    } finally {
      setIsScreening(false);
    }
  };

  const handleGenerateQuestions = async (candidate: any) => {
    try {
      setLoadingQuestions(true);
      const res = await fetch('/api/ai/interview-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateName: candidate.name,
          role: candidate.role,
          skills: candidate.skills
        })
      });
      const data = await res.json();
      setInterviewQuestions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error generating questions:', err);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleRagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ragQuery.trim()) return;
    const userQ = ragQuery;
    setRagQuery('');
    setRagChatHistory(prev => [...prev, { sender: 'user', text: userQ }]);
    setRagLoading(true);
    try {
      const res = await fetch('/api/ai/rag-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userQ })
      });
      const data = await res.json();
      setRagChatHistory(prev => [...prev, { sender: 'ai', text: data.answer }]);
    } catch (err) {
      setRagChatHistory(prev => [...prev, { sender: 'ai', text: 'Error connecting to RAG assistant.' }]);
    } finally {
      setRagLoading(false);
    }
  };

  const handleCreateCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newCandForm,
          experienceYears: Number(newCandForm.experienceYears),
          skills: newCandForm.skills.split(',').map(s => s.trim())
        })
      });
      if (res.ok) {
        const created = await res.json();
        setCandidates([created, ...candidates]);
        setIsAddingCandidate(false);
        setNewCandForm({
          name: '', email: '', phone: '', location: '', role: 'Senior Full-Stack Engineer (MERN)',
          experienceYears: 4, skills: 'MongoDB, Express, React, Node, AWS', resumeText: ''
        });
      }
    } catch (err) {
      console.error('Error adding candidate:', err);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newJobForm,
          requirements: newJobForm.requirements.split(',').map(r => r.trim())
        })
      });
      if (res.ok) {
        const created = await res.json();
        setJobs([created, ...jobs]);
        setIsAddingJob(false);
        setNewJobForm({
          title: '', department: 'Engineering', location: 'Remote', salary: '$150k - $200k',
          description: '', requirements: 'Node.js, React, MongoDB, AWS'
        });
      }
    } catch (err) {
      console.error('Error adding job:', err);
    }
  };

  // Filtered candidates for OpenSearch view
  const filteredCandidates = candidates.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.skills.some((s: string) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesRole = selectedRole === 'All' || c.role === selectedRole;
    const matchesScore = c.matchScore >= minMatchScore;
    const matchesStage = selectedStage === 'All' || c.stage === selectedStage;
    const matchesSkill = selectedSkill === 'All' || c.skills.includes(selectedSkill);
    return matchesSearch && matchesRole && matchesScore && matchesStage && matchesSkill;
  });

  const stages = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'];

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'Applied': return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
      case 'Screening': return 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300';
      case 'Interview': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300';
      case 'Offer': return 'bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300';
      case 'Hired': return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300';
      case 'Rejected': return 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} font-sans antialiased transition-colors duration-200`}>
      
      {/* TOP NAVIGATION BAR: Strict 3-zone contract */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-8 px-6 py-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-600 text-white font-bold text-lg shadow-sm">
            H
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            HireMind <span className="text-emerald-600 dark:text-emerald-400">AI</span>
          </span>
        </div>

        {/* Zone 2: 4-5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button 
            onClick={() => setActiveTab('pipeline')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap ${activeTab === 'pipeline' ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : ''}`}
          >
            ATS Pipeline
          </button>
          <button 
            onClick={() => setActiveTab('candidates')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap ${activeTab === 'candidates' ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : ''}`}
          >
            Candidates & OpenSearch ({candidates.length})
          </button>
          <button 
            onClick={() => setActiveTab('jobs')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap ${activeTab === 'jobs' ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : ''}`}
          >
            Job Openings ({jobs.length})
          </button>
          <button 
            onClick={() => setActiveTab('rag')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap flex items-center gap-1.5 ${activeTab === 'rag' ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : ''}`}
          >
            <Sparkles className="w-4 h-4 text-emerald-500" /> RAG Q&A Assistant
          </button>
          <button 
            onClick={() => setActiveTab('stack')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap ${activeTab === 'stack' ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : ''}`}
          >
            Stack & DevOps
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action + Theme Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Toggle theme"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button 
            onClick={() => setIsAddingCandidate(true)}
            className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors shadow-sm whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" /> Add Candidate
          </button>
        </div>
      </header>

      {/* SUB-NAV FOR MOBILE / SUB-TABS */}
      <div className="md:hidden flex overflow-x-auto gap-2 px-6 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-sm">
        <button onClick={() => setActiveTab('pipeline')} className={`px-3 py-1.5 rounded-md whitespace-nowrap ${activeTab === 'pipeline' ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-slate-600'}`}>Pipeline</button>
        <button onClick={() => setActiveTab('candidates')} className={`px-3 py-1.5 rounded-md whitespace-nowrap ${activeTab === 'candidates' ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-slate-600'}`}>Candidates</button>
        <button onClick={() => setActiveTab('jobs')} className={`px-3 py-1.5 rounded-md whitespace-nowrap ${activeTab === 'jobs' ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-slate-600'}`}>Jobs</button>
        <button onClick={() => setActiveTab('rag')} className={`px-3 py-1.5 rounded-md whitespace-nowrap ${activeTab === 'rag' ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-slate-600'}`}>RAG Assistant</button>
        <button onClick={() => setActiveTab('stack')} className={`px-3 py-1.5 rounded-md whitespace-nowrap ${activeTab === 'stack' ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-slate-600'}`}>Stack & DevOps</button>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">

        {/* METRICS BANNER */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
              <span>Total Candidates</span>
              <Users className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              524 <span className="text-xs font-normal text-emerald-600">+12% this mo</span>
            </div>
            <div className="mt-1 text-xs text-slate-500">Managed in MongoDB Atlas</div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
              <span>Open Positions</span>
              <Briefcase className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {jobs.length} Active
            </div>
            <div className="mt-1 text-xs text-slate-500">Full-stack & AI roles</div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
              <span>OpenSearch Latency</span>
              <Search className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              4.2 ms
            </div>
            <div className="mt-1 text-xs text-slate-500">10+ filters indexed</div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
              <span>Redis Cache Hit Rate</span>
              <ZapIcon className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              98.4%
            </div>
            <div className="mt-1 text-xs text-slate-500">In-memory session store</div>
          </div>
        </div>

        {/* TAB 1: PIPELINE / KANBAN BOARD */}
        {activeTab === 'pipeline' && (
          <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recruitment Pipeline</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Drag or move candidate cards across interview stages</p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setActiveTab('candidates')}
                  className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                >
                  Switch to Table View
                </button>
              </div>
            </div>

            {/* Kanban columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 overflow-x-auto pb-4">
              {stages.map(stage => {
                const stageCandidates = candidates.filter(c => c.stage === stage);
                return (
                  <div key={stage} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex flex-col min-w-[240px]">
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                      <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">{stage}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                        {stageCandidates.length}
                      </span>
                    </div>

                    <div className="flex flex-col gap-3 flex-1 overflow-y-auto max-h-[600px]">
                      {stageCandidates.length === 0 ? (
                        <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                          No candidates
                        </div>
                      ) : (
                        stageCandidates.map(c => (
                          <div 
                            key={c.id}
                            onClick={() => setSelectedCandidate(c)}
                            className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-lg border border-slate-200 dark:border-slate-700/80 hover:border-emerald-500 transition-all cursor-pointer shadow-xs group"
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                {c.name}
                              </div>
                              <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-mono tabular-nums">
                                {c.matchScore}%
                              </span>
                            </div>

                            <div className="text-xs text-slate-500 dark:text-slate-400 mb-3 line-clamp-1">
                              {c.role}
                            </div>

                            <div className="flex flex-wrap gap-1 mb-3">
                              {c.skills.slice(0, 3).map((s: string, idx: number) => (
                                <span key={idx} className="text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                                  {s}
                                </span>
                              ))}
                              {c.skills.length > 3 && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500">
                                  +{c.skills.length - 3}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-[11px] text-slate-400">
                              <span>{c.experienceYears}y exp</span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-medium">View &rarr;</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: CANDIDATES DIRECTORY & OPENSEARCH FILTERS */}
        {activeTab === 'candidates' && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Candidate Database & OpenSearch</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Filtered across 524 indexed candidate profiles</p>
              </div>
              <button 
                onClick={() => setIsAddingCandidate(true)}
                className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" /> Add Candidate
              </button>
            </div>

            {/* OPENSEARCH 10+ FILTERS BAR */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800 mb-6">
              
              {/* 1. Full-text search */}
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search name, skill, keyword..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* 2. Role Filter */}
              <div>
                <select 
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="All">All Roles</option>
                  {jobs.map(j => <option key={j.id} value={j.title}>{j.title}</option>)}
                </select>
              </div>

              {/* 3. Stage Filter */}
              <div>
                <select 
                  value={selectedStage}
                  onChange={(e) => setSelectedStage(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="All">All Pipeline Stages</option>
                  {stages.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {/* 4. Min Match Score Slider */}
              <div className="flex flex-col justify-center px-2">
                <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                  <span>Min Match: {minMatchScore}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="95" 
                  step="5"
                  value={minMatchScore}
                  onChange={(e) => setMinMatchScore(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              {/* 5. Reset Filter Button */}
              <div className="flex items-center">
                <button 
                  onClick={() => { setSearchQuery(''); setSelectedRole('All'); setSelectedStage('All'); setMinMatchScore(0); setSelectedSkill('All'); }}
                  className="w-full px-3 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  Reset Filters
                </button>
              </div>

            </div>

            {/* CANDIDATES TABLE */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4">Candidate</th>
                    <th className="py-3 px-4">Target Role</th>
                    <th className="py-3 px-4">Match Score</th>
                    <th className="py-3 px-4">Stage</th>
                    <th className="py-3 px-4">Key Skills</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {filteredCandidates.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500">
                        No candidates match the OpenSearch filters.
                      </td>
                    </tr>
                  ) : (
                    filteredCandidates.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img src={c.avatar} alt={c.name} className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700" />
                            <div>
                              <div className="font-semibold text-slate-900 dark:text-white">{c.name}</div>
                              <div className="text-xs text-slate-500">{c.email} · {c.location}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300 text-xs font-medium">
                          {c.role}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center px-2 py-0.5 rounded font-mono text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 tabular-nums">
                            {c.matchScore}%
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getStageColor(c.stage)}`}>
                            {c.stage}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {c.skills.slice(0, 3).map((s: string, idx: number) => (
                              <span key={idx} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {s}
                              </span>
                            ))}
                            {c.skills.length > 3 && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                                +{c.skills.length - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button 
                            onClick={() => setSelectedCandidate(c)}
                            className="px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 rounded-lg hover:bg-emerald-100 transition-colors"
                          >
                            View Profile
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* TAB 3: JOB OPENINGS */}
        {activeTab === 'jobs' && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Job Openings & Funnels</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Manage active job requisitions and candidate funnels</p>
              </div>
              <button 
                onClick={() => setIsAddingJob(true)}
                className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" /> Post New Job
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {jobs.map(job => {
                const jobApplicants = candidates.filter(c => c.role === job.title || c.appliedJobId === job.id);
                return (
                  <div key={job.id} className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{job.title}</h3>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-medium">
                          {job.status}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-4">
                        <span>{job.department}</span>
                        <span>·</span>
                        <span>{job.location}</span>
                        <span>·</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{job.salary}</span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
                        {job.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {job.requirements.map((req: string, idx: number) => (
                          <span key={idx} className="text-[11px] px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                            {req}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Applicants in Pipeline: <strong className="text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">{jobApplicants.length + job.applicantsCount}</strong>
                      </div>
                      <button 
                        onClick={() => {
                          setSelectedRole(job.title);
                          setActiveTab('candidates');
                        }}
                        className="px-3 py-1.5 text-xs font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                      >
                        View Applicants
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: RAG Q&A ASSISTANT */}
        {activeTab === 'rag' && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Gemini RAG Recruitment Assistant</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Ask natural language questions across all 500+ candidate profiles and resumes</p>
              </div>
            </div>

            {/* Chat Box */}
            <div className="flex flex-col h-[450px] bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 p-4 mb-4 overflow-y-auto gap-4">
              {ragChatHistory.map((msg, index) => (
                <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xl rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs ${
                    msg.sender === 'user' 
                      ? 'bg-emerald-600 text-white rounded-br-xs' 
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-xs'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {ragLoading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 text-sm text-slate-500 animate-pulse">
                    Analyzing candidate database with Gemini RAG...
                  </div>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form onSubmit={handleRagSubmit} className="flex gap-3">
              <input 
                type="text" 
                placeholder="e.g. 'Which candidates have MongoDB and Redis expertise?' or 'Summarize Piyush Nagbansi\'s experience'" 
                value={ragQuery}
                onChange={(e) => setRagQuery(e.target.value)}
                className="flex-1 px-4 py-3 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
              />
              <button 
                type="submit" 
                disabled={ragLoading}
                className="px-6 py-3 text-sm font-medium text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50 whitespace-nowrap"
              >
                Ask Assistant
              </button>
            </form>
          </div>
        )}

        {/* TAB 5: STACK & DEVOPS MONITOR */}
        {activeTab === 'stack' && stackStats && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">MERN & Cloud Architecture Telemetry</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Real-time status of MongoDB, Express, React, Node, Redis, OpenSearch, and AWS infrastructure</p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Redis */}
                <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      <ZapIcon className="w-4 h-4 text-amber-500" /> Redis Cache
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">Active</span>
                  </div>
                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex justify-between"><span>Hit Rate:</span> <strong className="font-mono text-emerald-600">{stackStats.redis.hitRate}</strong></div>
                    <div className="flex justify-between"><span>Keys Cached:</span> <strong className="font-mono">{stackStats.redis.keysCached}</strong></div>
                    <div className="flex justify-between"><span>Memory:</span> <strong className="font-mono">{stackStats.redis.memoryUsed}</strong></div>
                    <div className="flex justify-between"><span>Latency:</span> <strong className="font-mono">{stackStats.redis.latency}</strong></div>
                  </div>
                </div>

                {/* OpenSearch */}
                <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      <Search className="w-4 h-4 text-blue-500" /> OpenSearch
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">Healthy</span>
                  </div>
                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex justify-between"><span>Indices:</span> <strong className="font-mono">{stackStats.openSearch.indices}</strong></div>
                    <div className="flex justify-between"><span>Documents:</span> <strong className="font-mono">{stackStats.openSearch.documentsIndexed}</strong></div>
                    <div className="flex justify-between"><span>Avg Query:</span> <strong className="font-mono text-emerald-600">{stackStats.openSearch.avgSearchLatency}</strong></div>
                    <div className="flex justify-between"><span>Active Filters:</span> <strong className="font-mono">{stackStats.openSearch.filtersActive}</strong></div>
                  </div>
                </div>

                {/* AWS S3 & EC2 */}
                <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      <HardDrive className="w-4 h-4 text-orange-500" /> AWS S3 & EC2
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">Online</span>
                  </div>
                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex justify-between"><span>EC2 Instance:</span> <strong className="font-mono">{stackStats.aws.ec2Instance}</strong></div>
                    <div className="flex justify-between"><span>CPU Usage:</span> <strong className="font-mono">{stackStats.aws.cpuUtilization}</strong></div>
                    <div className="flex justify-between"><span>S3 Bucket:</span> <strong className="font-mono text-xs truncate max-w-[130px]">{stackStats.aws.s3Bucket}</strong></div>
                    <div className="flex justify-between"><span>Storage Used:</span> <strong className="font-mono">{stackStats.aws.storageUsed}</strong></div>
                  </div>
                </div>

                {/* GitHub Actions */}
                <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      <GitBranch className="w-4 h-4 text-purple-500" /> GitHub Actions CI/CD
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">Passing</span>
                  </div>
                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex justify-between"><span>Last Build:</span> <strong className="font-mono text-emerald-600">{stackStats.ciCd.lastBuildStatus}</strong></div>
                    <div className="flex justify-between"><span>Branch:</span> <strong className="font-mono">{stackStats.ciCd.branch}</strong></div>
                    <div className="flex justify-between"><span>Commit:</span> <strong className="font-mono">{stackStats.ciCd.commitHash}</strong></div>
                    <div className="flex justify-between"><span>Duration:</span> <strong className="font-mono">{stackStats.ciCd.duration}</strong></div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

      </main>

      {/* CANDIDATE DETAIL MODAL */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            
            <div className="flex items-start justify-between pb-4 mb-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-4">
                <img src={selectedCandidate.avatar} alt={selectedCandidate.name} className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500" />
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedCandidate.name}</h3>
                  <p className="text-sm text-slate-500">{selectedCandidate.role} · {selectedCandidate.location}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{selectedCandidate.email} · {selectedCandidate.phone}</p>
                </div>
              </div>
              <button 
                onClick={() => { setSelectedCandidate(null); setScreeningResult(null); setInterviewQuestions([]); }}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">

              {/* Status & Match Score */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="text-xs text-slate-500 mb-1">AI Match Score</div>
                  <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                    {selectedCandidate.matchScore}%
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="text-xs text-slate-500 mb-1">Pipeline Stage</div>
                  <select 
                    value={selectedCandidate.stage}
                    onChange={(e) => handleStageChange(selectedCandidate.id, e.target.value)}
                    className="w-full mt-1 px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    {stages.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="text-xs text-slate-500 mb-1">Experience</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white font-mono">
                    {selectedCandidate.experienceYears} Years
                  </div>
                </div>
              </div>

              {/* AI Screening Actions */}
              <div className="flex flex-wrap gap-3">
                <button 
                  onClick={() => handleRunAiScreening(selectedCandidate)}
                  disabled={isScreening}
                  className="flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" /> {isScreening ? 'Running Gemini AI Screen...' : 'Run Gemini AI Screening'}
                </button>
                <button 
                  onClick={() => handleGenerateQuestions(selectedCandidate)}
                  disabled={loadingQuestions}
                  className="flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-emerald-500" /> {loadingQuestions ? 'Generating...' : 'Generate Interview Questions'}
                </button>
              </div>

              {/* AI Screening Result Banner */}
              {screeningResult && (
                <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 rounded-xl space-y-3">
                  <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300 text-sm">
                    <Sparkles className="w-4 h-4" /> Gemini AI Screening Result ({screeningResult.matchScore}%)
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300">{screeningResult.summary}</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div>
                      <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mb-1">Key Strengths</div>
                      <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                        {screeningResult.pros?.map((p: string, i: number) => <li key={i}>{p}</li>)}
                      </ul>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 mb-1">Gaps / Interview Focus</div>
                      <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                        {screeningResult.cons?.map((c: string, i: number) => <li key={i}>{c}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Interview Questions Generator Result */}
              {interviewQuestions.length > 0 && (
                <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-4 rounded-xl space-y-3">
                  <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-emerald-600" /> Tailored Interview Questions
                  </div>
                  <div className="space-y-3">
                    {interviewQuestions.map((q, idx) => (
                      <div key={idx} className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                        <div className="font-semibold text-slate-900 dark:text-white flex items-center justify-between">
                          <span>Q{idx+1}: {q.question}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">{q.category}</span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400"><strong>Evaluation Guideline:</strong> {q.evaluationGuideline}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Skills & Summary */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Candidate Summary</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{selectedCandidate.summary}</p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Skills & Technologies</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCandidate.skills.map((s: string, idx: number) => (
                      <span key={idx} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Resume Excerpt</h4>
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">
                    {selectedCandidate.resumeText}
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ADD CANDIDATE MODAL */}
      {isAddingCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add New Candidate Profile</h3>
              <button onClick={() => setIsAddingCandidate(false)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCandidate} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Alex Morgan"
                  value={newCandForm.name}
                  onChange={(e) => setNewCandForm({...newCandForm, name: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Email</label>
                  <input 
                    type="email" 
                    required
                    placeholder="alex@example.com"
                    value={newCandForm.email}
                    onChange={(e) => setNewCandForm({...newCandForm, email: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Location</label>
                  <input 
                    type="text" 
                    placeholder="San Francisco, CA"
                    value={newCandForm.location}
                    onChange={(e) => setNewCandForm({...newCandForm, location: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Role</label>
                  <select 
                    value={newCandForm.role}
                    onChange={(e) => setNewCandForm({...newCandForm, role: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    {jobs.map(j => <option key={j.id} value={j.title}>{j.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Experience (Years)</label>
                  <input 
                    type="number" 
                    min="0"
                    max="30"
                    value={newCandForm.experienceYears}
                    onChange={(e) => setNewCandForm({...newCandForm, experienceYears: Number(e.target.value)})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Skills (comma separated)</label>
                <input 
                  type="text" 
                  placeholder="React, Node.js, MongoDB, Redis, AWS"
                  value={newCandForm.skills}
                  onChange={(e) => setNewCandForm({...newCandForm, skills: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Resume Text / Summary</label>
                <textarea 
                  rows={4}
                  placeholder="Paste resume or summary here..."
                  value={newCandForm.resumeText}
                  onChange={(e) => setNewCandForm({...newCandForm, resumeText: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setIsAddingCandidate(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700"
                >
                  Save & Index Candidate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD JOB MODAL */}
      {isAddingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Post New Job Opening</h3>
              <button onClick={() => setIsAddingJob(false)} className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Job Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Senior Frontend Engineer"
                  value={newJobForm.title}
                  onChange={(e) => setNewJobForm({...newJobForm, title: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Department</label>
                  <input 
                    type="text" 
                    value={newJobForm.department}
                    onChange={(e) => setNewJobForm({...newJobForm, department: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Location</label>
                  <input 
                    type="text" 
                    value={newJobForm.location}
                    onChange={(e) => setNewJobForm({...newJobForm, location: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Salary Range</label>
                  <input 
                    type="text" 
                    value={newJobForm.salary}
                    onChange={(e) => setNewJobForm({...newJobForm, salary: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Requirements (comma separated)</label>
                  <input 
                    type="text" 
                    value={newJobForm.requirements}
                    onChange={(e) => setNewJobForm({...newJobForm, requirements: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Job Description</label>
                <textarea 
                  rows={4}
                  value={newJobForm.description}
                  onChange={(e) => setNewJobForm({...newJobForm, description: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  placeholder="Describe the role responsibilities..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setIsAddingJob(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700"
                >
                  Publish Job Opening
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

function ZapIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
    </svg>
  );
}
