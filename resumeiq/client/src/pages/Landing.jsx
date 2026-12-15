import { Link } from 'react-router-dom';
import { BarChart3, CheckCircle2, FileSearch, GaugeCircle, LineChart, MessagesSquare, Target, XCircle } from 'lucide-react';
import { Logo } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useTitle from '../hooks/useTitle.js';

const FEATURES = [
  { icon: FileSearch, title: 'Reads your actual resume', text: 'Upload a PDF or DOCX. ResumeIQ extracts your contact details, education, skills, projects, experience and certifications.' },
  { icon: GaugeCircle, title: 'ATS compatibility estimate', text: 'See how readable your resume is to screening software, with the specific issues that lower the score.' },
  { icon: Target, title: 'Job role and job description match', text: 'Compare your skills with a target role, or paste a real job description to see matched and missing keywords.' },
  { icon: BarChart3, title: 'Section-by-section feedback', text: 'Every section is rated, and gaps are labelled as missing information or weak writing so you know what to fix first.' },
  { icon: MessagesSquare, title: 'Interview preparation', text: 'Get five questions drawn from your resume and the role, plus project ideas that close your skill gaps.' },
  { icon: LineChart, title: 'Progress you can track', text: 'Every analysis is saved. Edit your resume, upload it again and compare the scores side by side.' },
];
const STEPS = [
  ['Upload your resume', 'PDF or DOCX, up to 5 MB.'],
  ['Choose a job role', 'Pick from common roles or type your own.'],
  ['Add a job description', 'Paste one for a sharper match, or skip it.'],
  ['Read your report', 'Scores, gaps, fixes and a PDF you can download.'],
];

function HeroSheet() {
  const mark = 'rounded bg-violet-100 px-1 text-violet-700';
  return (
    <div className="relative mx-auto w-full max-w-[460px]" aria-hidden="true">
      <div className="rounded-lg border border-ink-100 bg-white p-6 shadow-[0_20px_60px_-25px_rgba(13,24,56,0.35)]">
        <p className="font-display text-lg font-semibold text-ink-900">Asha Verma</p>
        <p className="text-xs text-ink-400">asha@example.com · github.com/asha</p>
        <div className="my-4 h-px bg-ink-100" />
        <p className="text-xs font-semibold text-ink-700">Skills</p>
        <p className="mt-1 text-xs leading-6 text-ink-600"><span className={mark}>React</span>, <span className={mark}>Node.js</span>, <span className={mark}>REST APIs</span>, MongoDB, Git, HTML, CSS</p>
        <p className="mt-4 text-xs font-semibold text-ink-700">Projects</p>
        <p className="mt-1 text-xs leading-6 text-ink-600">Built a task manager with <span className={mark}>JWT authentication</span> used by classmates. Worked on a weather dashboard.</p>
        <div className="mt-4 space-y-2"><div className="h-2 w-11/12 rounded bg-ink-100" /><div className="h-2 w-9/12 rounded bg-ink-100" /><div className="h-2 w-10/12 rounded bg-ink-100" /></div>
      </div>
      <div className="absolute -right-3 top-6 w-40 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 sm:-right-10"><CheckCircle2 className="mb-1 h-4 w-4" />Matches 3 required keywords for Full Stack Developer</div>
      <div className="absolute -left-3 top-[58%] w-44 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900 sm:-left-10"><XCircle className="mb-1 h-4 w-4" />Not found: SQL, Docker. Add them only if you have used them.</div>
      <div className="absolute -bottom-5 right-4 flex items-center gap-3 rounded-lg border border-ink-100 bg-white px-4 py-3 shadow-sm">
        <span className="font-display text-3xl font-semibold text-amber-600">72</span><span className="text-xs leading-tight text-ink-500">ATS estimate<br />Illustrative example</span>
      </div>
    </div>
  );
}

export default function Landing() {
  useTitle('');
  const { user } = useAuth();
  return (
    <div className="bg-white">
      <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-ink-600 md:flex" aria-label="Sections">
            <a href="#features" className="hover:text-ink-900">Features</a><a href="#how" className="hover:text-ink-900">How it works</a><a href="#benefits" className="hover:text-ink-900">Benefits</a><a href="#about" className="hover:text-ink-900">About</a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? <Link to="/dashboard" className="btn-primary">Open dashboard</Link> : (<><Link to="/login" className="btn-ghost">Login</Link><Link to="/register" className="btn-primary hidden sm:inline-flex">Get Started</Link></>)}
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-16 px-5 pb-24 pt-16 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
        <div className="riq-rise">
          <h1 className="text-4xl font-semibold leading-[1.08] sm:text-6xl">Your Resume. Your Next Opportunity.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-500">ResumeIQ reads your resume the way a recruiter's screening tool does, compares it with the job you want, and tells you exactly what to fix. Built for students applying for their first internship or job.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to={user ? '/analyze' : '/register'} className="btn-accent px-6 py-3 text-base">Get Started</Link>
            {!user && <Link to="/login" className="btn-ghost px-6 py-3 text-base">Login</Link>}
          </div>
          <p className="mt-5 text-sm text-ink-400">Free to use. Your resume is analysed once and only its text is stored.</p>
        </div>
        <HeroSheet />
      </section>

      <section id="features" className="border-t border-ink-100 bg-[#F5F6FA] py-24">
        <div className="mx-auto grid max-w-6xl gap-14 px-5 lg:grid-cols-[0.8fr_1.4fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-3xl font-semibold sm:text-4xl">Feedback specific enough to act on</h2>
            <p className="mt-4 text-ink-500">Generic resume tips are everywhere. ResumeIQ points to what is missing from your resume, for your target role.</p>
          </div>
          <div className="divide-y divide-ink-200 border-y border-ink-200">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-5 py-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700"><Icon className="h-5 w-5" /></div>
                <div><h3 className="text-lg font-semibold">{title}</h3><p className="mt-1 text-ink-500">{text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="py-24">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="max-w-xl text-3xl font-semibold sm:text-4xl">From upload to action plan in four steps</h2>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="relative border-t-2 border-ink-900 pt-5">
                <span className="font-display text-sm font-semibold text-violet-600">Step {i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{t}</h3><p className="mt-1 text-sm text-ink-500">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="benefits" className="bg-ink-900 py-24 text-ink-100">
        <div className="mx-auto grid max-w-6xl gap-14 px-5 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold text-white sm:text-4xl">Know where you stand before a recruiter does</h2>
            <p className="mt-4 text-ink-200">Most student resumes are rejected for fixable reasons: missing keywords, vague bullets and layouts that software cannot read.</p>
            <Link to={user ? '/analyze' : '/register'} className="btn mt-8 bg-white text-ink-900 hover:bg-ink-100">Analyze my resume</Link>
          </div>
          <ul className="space-y-5">
            {['Spot missing skills and keywords for the exact role you want.', 'Fix weak project and experience descriptions with concrete suggestions.', 'Get a draft professional summary built only from what your resume already says.', 'Practise with interview questions based on your own projects.'].map((b) => (
              <li key={b} className="flex gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-violet-300" /><span>{b}</span></li>
            ))}
            <li className="rounded-lg border border-white/15 p-4 text-sm text-ink-200"><strong className="text-white">What we will not do:</strong> invent skills or experience for you, or promise that a resume will pass any company's ATS. Scores are estimates to guide your edits.</li>
          </ul>
        </div>
      </section>

      <section id="about" className="border-t border-ink-100 bg-[#F5F6FA] py-24">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-sm font-semibold uppercase tracking-wider text-violet-600">
              About Our Project
            </span>
            <h2 className="mt-3 text-3xl font-semibold text-ink-900 sm:text-4xl">
              Meet the Team Behind ResumeIQ
            </h2>
            <p className="mt-5 leading-relaxed text-ink-500">
              ResumeIQ is a college mini project designed to help students and
              job seekers understand their resumes, estimate ATS compatibility,
              identify skill gaps and improve their job applications.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-ink-100 bg-white p-8 shadow-sm">
              <h3 className="text-xl font-semibold text-ink-900">
                Dipanshu Mishra
              </h3>
              <p className="mt-2 text-sm font-medium text-violet-600">
                Project Team Member
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-500">
                B.Tech Computer Science student. Contributed to the development
                of ResumeIQ.
              </p>
            </div>

            <div className="rounded-xl border border-ink-100 bg-white p-8 shadow-sm">
              <h3 className="text-xl font-semibold text-ink-900">
                Utkarsh Chaturvedi
              </h3>
              <p className="mt-2 text-sm font-medium text-violet-600">
                Project Team Member
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-500">
                Contributed to the development of ResumeIQ.
              </p>
            </div>

            <div className="rounded-xl border border-ink-100 bg-white p-8 shadow-sm">
              <h3 className="text-xl font-semibold text-ink-900">
                Kedar Vishwakarma
              </h3>
              <p className="mt-2 text-sm font-medium text-violet-600">
                Project Team Member
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-500">
                Contributed to the development of ResumeIQ.
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-xl bg-ink-900 p-8 text-center text-white">
            <h3 className="text-xl font-semibold">Technology Stack</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-200">
              React, Node.js, Express.js, SQLite and other technologies used
              in the project.
            </p>
          </div>
        </div>
      </section>


      <footer className="border-t border-ink-100 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-sm text-ink-500">
          <Logo />
          <p>ResumeIQ is a college mini project. Scores are estimates, not employer ATS results.</p>

          <div className="flex flex-wrap gap-5">
            <Link to="/login" className="hover:text-ink-900">Login</Link>
            <Link to="/register" className="hover:text-ink-900">Create account</Link>
            <a
              href="https://github.com/mishradipanshu621-cell/ResumeIQ"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink-900"
            >
              GitHub Repository ↗
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
