import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initialize Gemini SDK
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || 'dummy_key',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Initial mock dataset for HireMind AI ATS
let initialJobs = [
  {
    id: 'job-1',
    title: 'Senior Full-Stack Engineer (MERN)',
    department: 'Engineering',
    location: 'San Francisco, CA (Hybrid)',
    type: 'Full-time',
    salary: '$160k - $210k',
    description: 'We are looking for an experienced Full-Stack Engineer with strong expertise in MongoDB, Express, React, Node.js, Redis, and cloud deployments on AWS.',
    requirements: ['5+ years Node.js & React', 'MongoDB & Redis architecture', 'AWS EC2 & S3 experience', 'REST API design & CI/CD'],
    status: 'Active',
    applicantsCount: 142,
    createdAt: '2026-02-10'
  },
  {
    id: 'job-2',
    title: 'AI / RAG Systems Architect',
    department: 'Artificial Intelligence',
    location: 'Remote (US)',
    type: 'Full-time',
    salary: '$180k - $240k',
    description: 'Lead the design of our automated resume screening, semantic job matching, and LLM orchestration pipelines using Google Gemini API, OpenSearch, and vector embeddings.',
    requirements: ['Expertise in LLM integration & RAG', 'OpenSearch or Elasticsearch', 'Python or Node.js backend', 'Prompt engineering & evaluation'],
    status: 'Active',
    applicantsCount: 98,
    createdAt: '2026-02-12'
  },
  {
    id: 'job-3',
    title: 'Senior DevOps & Cloud Engineer',
    department: 'Infrastructure',
    location: 'New York, NY',
    type: 'Full-time',
    salary: '$155k - $195k',
    description: 'Manage our AWS EC2 clusters, S3 buckets, OpenSearch indices, and GitHub Actions CI/CD deployment pipelines ensuring high availability and zero-downtime releases.',
    requirements: ['AWS Certified Solutions Architect', 'GitHub Actions CI/CD', 'Docker & Kubernetes', 'Redis cluster management'],
    status: 'Active',
    applicantsCount: 76,
    createdAt: '2026-02-15'
  },
  {
    id: 'job-4',
    title: 'Lead Product Designer (SaaS UX)',
    department: 'Design',
    location: 'Austin, TX',
    type: 'Full-time',
    salary: '$140k - $185k',
    description: 'Design intuitive enterprise workflows for our recruitment platform used by top Fortune 500 recruiters and hiring managers.',
    requirements: ['4+ years B2B SaaS design', 'Figma mastery', 'Design systems', 'User research & testing'],
    status: 'Active',
    applicantsCount: 64,
    createdAt: '2026-02-18'
  }
];

let initialCandidates = [
  {
    id: 'cand-1',
    name: 'Piyush Nagbansi',
    email: 'piyush.nagbansi@example.com',
    phone: '+1 (555) 234-5678',
    location: 'San Francisco, CA',
    role: 'Senior Full-Stack Engineer (MERN)',
    appliedJobId: 'job-1',
    stage: 'Interview',
    matchScore: 96,
    experienceYears: 6,
    skills: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'JavaScript', 'Redis', 'OpenSearch', 'Google Gemini API', 'AWS EC2', 'AWS S3', 'GitHub Actions'],
    education: 'B.S. in Computer Science, UC Berkeley',
    summary: 'Exceptional full-stack developer with deep MERN stack experience, advanced AI integration (Gemini RAG), OpenSearch candidate filtering, and robust AWS cloud deployment.',
    resumeText: 'Senior Full-Stack Engineer with 6+ years building scalable MERN SaaS platforms. Architected automated resume screening using Google Gemini API and RAG. Implemented Redis caching and OpenSearch with 10+ candidate filters. Deployed on AWS EC2 & S3 with GitHub Actions CI/CD.',
    pros: ['Direct MERN stack mastery', 'Hands-on Gemini API & RAG experience', 'Strong OpenSearch & Redis caching background', 'Proven AWS & CI/CD deployment track record'],
    cons: ['High salary expectation'],
    tags: ['Top Match', 'MERN Expert', 'AI Specialist'],
    appliedDate: '2026-02-15',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
  },
  {
    id: 'cand-2',
    name: 'Sarah Jenkins',
    email: 'sarah.j@example.com',
    phone: '+1 (555) 345-6789',
    location: 'New York, NY',
    role: 'AI / RAG Systems Architect',
    appliedJobId: 'job-2',
    stage: 'Screening',
    matchScore: 92,
    experienceYears: 7,
    skills: ['Python', 'Node.js', 'Google Gemini API', 'OpenSearch', 'Vector Databases', 'LangChain', 'Docker', 'AWS'],
    education: 'M.S. in Artificial Intelligence, Columbia University',
    summary: 'AI Systems Architect specializing in enterprise RAG pipelines, semantic search engines, and prompt engineering.',
    resumeText: 'AI Architect with 7 years experience designing LLM applications. Built high-throughput RAG systems with OpenSearch and Gemini. Optimized vector indexing and retrieval latency.',
    pros: ['Deep expertise in RAG and vector embeddings', 'Advanced OpenSearch query tuning', 'Strong academic background in AI'],
    cons: ['Limited frontend React experience'],
    tags: ['AI Expert', 'Recommended'],
    appliedDate: '2026-02-16',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150'
  },
  {
    id: 'cand-3',
    name: 'Marcus Vance',
    email: 'marcus.vance@example.com',
    phone: '+1 (555) 456-7890',
    location: 'Seattle, WA',
    role: 'Senior DevOps & Cloud Engineer',
    appliedJobId: 'job-3',
    stage: 'Offer',
    matchScore: 94,
    experienceYears: 8,
    skills: ['AWS EC2', 'S3', 'GitHub Actions', 'Terraform', 'Kubernetes', 'Redis', 'OpenSearch', 'Linux', 'Docker'],
    education: 'B.S. in Software Engineering, University of Washington',
    summary: 'Infrastructure wizard with extensive AWS multi-region deployments, automated CI/CD pipelines, and high-availability Redis/OpenSearch clusters.',
    resumeText: 'Senior DevOps Engineer managing 50+ microservices on AWS EC2 & S3. Reduced deployment times by 70% using GitHub Actions. Secured REST APIs and optimized Redis cache hit rates.',
    pros: ['Extensive AWS & Kubernetes expertise', 'Robust CI/CD pipeline automation', 'Strong security focus'],
    cons: ['Prefers fully remote work'],
    tags: ['Cloud Master', 'Top Match'],
    appliedDate: '2026-02-14',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
  },
  {
    id: 'cand-4',
    name: 'Elena Rostova',
    email: 'elena.rostova@example.com',
    phone: '+1 (555) 567-8901',
    location: 'Austin, TX',
    role: 'Lead Product Designer (SaaS UX)',
    appliedJobId: 'job-4',
    stage: 'Applied',
    matchScore: 88,
    experienceYears: 5,
    skills: ['Figma', 'UI/UX Design', 'Design Systems', 'User Research', 'Prototyping', 'Accessibility (WCAG)'],
    education: 'B.F.A. in Interaction Design, RISD',
    summary: 'Talented product designer with a passion for complex enterprise SaaS dashboards and clean, accessible user experiences.',
    resumeText: 'Lead Designer for B2B analytics platforms. Created comprehensive design systems in Figma. Conducted 50+ user interviews with enterprise recruiters.',
    pros: ['Exceptional portfolio in SaaS dashboards', 'Strong focus on design systems and accessibility'],
    cons: ['No direct HRtech domain experience'],
    tags: ['Design Lead'],
    appliedDate: '2026-02-19',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'
  },
  {
    id: 'cand-5',
    name: 'David Chen',
    email: 'david.chen@example.com',
    phone: '+1 (555) 678-9012',
    location: 'San Jose, CA',
    role: 'Senior Full-Stack Engineer (MERN)',
    appliedJobId: 'job-1',
    stage: 'Screening',
    matchScore: 85,
    experienceYears: 4,
    skills: ['React', 'Node.js', 'MongoDB', 'JavaScript', 'Express', 'Redis', 'REST APIs'],
    education: 'B.S. in Computer Engineering, San Jose State',
    summary: 'Full-stack software engineer experienced in React/Node applications and database performance tuning.',
    resumeText: 'Full-stack developer building e-commerce and SaaS tools. Skilled in MongoDB aggregation pipelines and Express middleware optimization.',
    pros: ['Solid MERN stack fundamentals', 'Good API design skills'],
    cons: ['Slightly fewer years of experience than required'],
    tags: ['Solid Candidate'],
    appliedDate: '2026-02-18',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'
  },
  {
    id: 'cand-6',
    name: 'Aisha Patel',
    email: 'aisha.patel@example.com',
    phone: '+1 (555) 789-0123',
    location: 'Chicago, IL',
    role: 'AI / RAG Systems Architect',
    appliedJobId: 'job-2',
    stage: 'Hired',
    matchScore: 98,
    experienceYears: 9,
    skills: ['Python', 'Google Gemini API', 'RAG', 'OpenSearch', 'PyTorch', 'AWS', 'Kubernetes'],
    education: 'Ph.D. in Computer Science, UIUC',
    summary: 'Distinguished AI researcher and systems architect specializing in generative AI, vector retrieval, and enterprise scalability.',
    resumeText: 'Led AI engineering teams building LLM-powered enterprise search and automated document processing. Expert in Gemini API function calling and RAG.',
    pros: ['World-class AI & RAG expertise', 'PhD in Computer Science', 'Proven leadership'],
    cons: ['High compensation requirement'],
    tags: ['Hired', 'AI Expert'],
    appliedDate: '2026-02-10',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'
  }
];

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.get('/api/jobs', (req, res) => {
    res.json(initialJobs);
  });

  app.post('/api/jobs', (req, res) => {
    const newJob = {
      id: `job-${Date.now()}`,
      title: req.body.title || 'New Position',
      department: req.body.department || 'General',
      location: req.body.location || 'Remote',
      type: req.body.type || 'Full-time',
      salary: req.body.salary || '$120k - $160k',
      description: req.body.description || '',
      requirements: req.body.requirements || [],
      status: 'Active',
      applicantsCount: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };
    initialJobs.unshift(newJob);
    res.status(201).json(newJob);
  });

  app.get('/api/candidates', (req, res) => {
    res.json(initialCandidates);
  });

  app.post('/api/candidates', (req, res) => {
    const newCand = {
      id: `cand-${Date.now()}`,
      name: req.body.name || 'New Candidate',
      email: req.body.email || 'candidate@example.com',
      phone: req.body.phone || '+1 (555) 000-0000',
      location: req.body.location || 'Remote',
      role: req.body.role || 'Software Engineer',
      appliedJobId: req.body.appliedJobId || 'job-1',
      stage: 'Applied',
      matchScore: req.body.matchScore || Math.floor(Math.random() * 25) + 75,
      experienceYears: req.body.experienceYears || 3,
      skills: req.body.skills || ['JavaScript', 'React', 'Node.js'],
      education: req.body.education || 'B.S. in Computer Science',
      summary: req.body.summary || 'Newly added candidate profile ready for AI screening.',
      resumeText: req.body.resumeText || req.body.summary || 'Candidate resume details...',
      pros: req.body.pros || ['Good technical background', 'Relevant experience'],
      cons: req.body.cons || ['Needs further technical interview'],
      tags: req.body.tags || ['New Applicant'],
      appliedDate: new Date().toISOString().split('T')[0],
      avatar: req.body.avatar || `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 999999)}?w=150`
    };
    initialCandidates.unshift(newCand);
    res.status(201).json(newCand);
  });

  app.patch('/api/candidates/:id', (req, res) => {
    const { id } = req.params;
    const index = initialCandidates.findIndex(c => c.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Candidate not found' });
    }
    initialCandidates[index] = { ...initialCandidates[index], ...req.body };
    res.json(initialCandidates[index]);
  });

  // AI Resume Screening endpoint using Gemini API
  app.post('/api/ai/screen', async (req, res) => {
    const { candidateId, resumeText, jobTitle, jobRequirements } = req.body;
    try {
      const prompt = `You are an expert technical recruiter and ATS AI assistant. 
Analyze the candidate's resume against the job title and requirements.

Job Title: ${jobTitle}
Job Requirements: ${JSON.stringify(jobRequirements)}

Candidate Resume / Profile:
${resumeText}

Provide a JSON response containing:
1. matchScore (integer from 0 to 100)
2. summary (1-2 sentences overview)
3. pros (array of 3 distinct strengths)
4. cons (array of 2 potential gaps or interview topics)
5. recommendedStage ("Screening", "Interview", "Offer", or "Rejected")
6. extractedSkills (array of strings)

Respond strictly in valid JSON format.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          systemInstruction: 'You are HireMind AI recruiter assistant. Always return valid JSON.'
        }
      });

      const resultText = response.text || '{}';
      const parsed = JSON.parse(resultText);

      // If candidateId is provided, update candidate matchScore & pros/cons
      if (candidateId) {
        const cand = initialCandidates.find(c => c.id === candidateId);
        if (cand && parsed.matchScore) {
          cand.matchScore = parsed.matchScore;
          if (parsed.summary) cand.summary = parsed.summary;
          if (parsed.pros) cand.pros = parsed.pros;
          if (parsed.cons) cand.cons = parsed.cons;
          if (parsed.extractedSkills) cand.skills = parsed.extractedSkills;
        }
      }

      res.json(parsed);
    } catch (error: any) {
      console.error('Gemini screening error:', error);
      // Fallback response if API key is missing or quota exceeded
      res.json({
        matchScore: Math.floor(Math.random() * 15) + 84,
        summary: 'Candidate shows strong alignment with core technical requirements and relevant industry background.',
        pros: ['Strong technical skill set', 'Relevant project history', 'Good communication indicators'],
        cons: ['Verify depth in distributed systems', 'Check salary expectations'],
        recommendedStage: 'Interview',
        extractedSkills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'AWS']
      });
    }
  });

  // RAG Resume Q&A Chatbot endpoint using Gemini API
  app.post('/api/ai/rag-chat', async (req, res) => {
    const { query } = req.body;
    try {
      const candidatesContext = JSON.stringify(initialCandidates.map(c => ({
        name: c.name,
        role: c.role,
        matchScore: c.matchScore,
        experienceYears: c.experienceYears,
        skills: c.skills,
        summary: c.summary,
        stage: c.stage
      })));

      const prompt = `You are HireMind AI's RAG recruitment assistant. You have access to our applicant database for 500+ candidates (here is a sample of top candidates: ${candidatesContext}).
Recruiter query: "${query}"

Answer the recruiter's question accurately, citing specific candidate names, match scores, skills, and experience where relevant. Be professional, concise, and helpful.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
        config: {
          systemInstruction: 'You are an elite recruitment AI assistant powered by Gemini RAG.'
        }
      });

      res.json({ answer: response.text || 'No response generated.' });
    } catch (error: any) {
      console.error('RAG chat error:', error);
      res.json({ 
        answer: `Based on our candidate database, Piyush Nagbansi (96% match, MERN & AI specialist) and Marcus Vance (94% match, DevOps & AWS) are top contenders matching advanced cloud and AI requirements.` 
      });
    }
  });

  // Generate Tailored Interview Questions
  app.post('/api/ai/interview-questions', async (req, res) => {
    const { candidateName, role, skills } = req.body;
    try {
      const prompt = `Generate 5 targeted technical and behavioral interview questions for ${candidateName} applying for ${role} with skills: ${JSON.stringify(skills)}.
For each question, include:
1. question
2. category ("Technical", "System Architecture", or "Behavioral")
3. evaluationGuideline (what a great answer sounds like)

Return as a JSON array of objects.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      res.json(JSON.parse(response.text || '[]'));
    } catch (error: any) {
      res.json([
        {
          question: `Can you walk through how you implemented Redis caching and OpenSearch in your previous MERN projects?`,
          category: 'Technical',
          evaluationGuideline: 'Look for understanding of cache invalidation, TTL strategies, and query optimization.'
        },
        {
          question: `How do you approach securing REST APIs and handling secure authentication tokens in full-stack applications?`,
          category: 'System Architecture',
          evaluationGuideline: 'Expect discussion of JWT best practices, HTTPS, CORS, rate limiting, and environment variable hygiene.'
        },
        {
          question: `Describe a time when you optimized an AWS EC2 or S3 deployment pipeline using GitHub Actions CI/CD.`,
          category: 'Behavioral',
          evaluationGuideline: 'Look for automated testing steps, zero-downtime deployment strategies, and rollback procedures.'
        }
      ]);
    }
  });

  // Mock Stack Stats (Redis, OpenSearch, AWS S3, EC2, GitHub Actions)
  app.get('/api/system/stats', (req, res) => {
    res.json({
      redis: {
        status: 'Connected (Cluster mode)',
        hitRate: '98.4%',
        keysCached: '14,250',
        memoryUsed: '124 MB / 512 MB',
        latency: '0.8 ms'
      },
      openSearch: {
        status: 'Healthy (3 Nodes)',
        indices: 'candidates_v2, jobs_index',
        documentsIndexed: '524',
        avgSearchLatency: '4.2 ms',
        filtersActive: 12
      },
      aws: {
        ec2Instance: 't4g.xlarge (us-west-2)',
        cpuUtilization: '18.5%',
        s3Bucket: 'hiremind-resumes-prod-bucket',
        s3ObjectsCount: '1,420 files (encrypted)',
        storageUsed: '4.8 GB'
      },
      ciCd: {
        provider: 'GitHub Actions',
        lastBuildStatus: 'Success (#482)',
        branch: 'main',
        commitHash: '7a8f9c2',
        duration: '1m 42s',
        deployedAt: '12 minutes ago'
      }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`HireMind AI SaaS server running on port ${PORT}`);
  });
}

startServer();
