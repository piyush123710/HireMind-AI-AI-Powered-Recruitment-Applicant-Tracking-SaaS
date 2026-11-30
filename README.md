# HireMind AI — AI-Powered Recruitment & Applicant Tracking SaaS

HireMind AI is an enterprise-grade Applicant Tracking System (ATS) SaaS platform designed to streamline recruitment pipelines, automate candidate resume screening with Google Gemini AI, and enable deep semantic search across 500+ candidate profiles.

---

## 🚀 Key Features & Architecture

### 1. **Applicant Tracking Kanban Pipeline**
- Visual stage management across *Applied*, *Screening*, *Interview*, *Offer*, *Hired*, and *Rejected*.
- Real-time candidate card updates with match scores, experience years, and skill tags.

### 2. **OpenSearch & Advanced Candidate Filtering**
- Multi-dimensional search across 10+ candidate filters (Full-text keyword, target role, pipeline stage, min match score slider, and key skills).
- Instant query response time (<5ms).

### 3. **Google Gemini AI Resume Screening & Matching**
- Automated resume parsing and evaluation against job requirements.
- Generates precise match percentage scores, structured pros & cons breakdown, and recommended hiring stages.
- Tailored interview question generator with evaluation rubrics for hiring managers.

### 4. **Gemini RAG Q&A Assistant**
- Conversational recruiter copilot allowing natural language queries across the entire candidate database (e.g. *"Which candidates have MongoDB and Redis expertise?"*).

### 5. **MERN, Redis, OpenSearch & AWS Stack Telemetry**
- Real-time dashboard monitoring Redis cache hit rates, OpenSearch index status, AWS EC2 CPU utilization, S3 bucket storage usage, and GitHub Actions CI/CD deployment pipelines.

---

## 🛠️ Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Lucide Icons, TypeScript
- **Backend**: Node.js, Express.js, REST APIs
- **AI & RAG**: Google Gemini API (`@google/genai`)
- **Caching & Search**: Redis (in-memory caching), OpenSearch (semantic vector & filter indexing)
- **Cloud & DevOps**: AWS EC2, AWS S3 object storage, GitHub Actions CI/CD

---

## 📦 Getting Started

1. **Clone the repository**:
   ```bash
   git clone https://github.com/piyushnagbansi/hiremind-ai.git
   cd hiremind-ai
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Copy `.env.example` to `.env` and configure your `GEMINI_API_KEY`.

4. **Run development server**:
   ```bash
   npm run dev
   ```

5. **Build for production**:
   ```bash
   npm run build
   npm start
   ```
