import { Link } from 'react-router-dom';
import { Logo } from './ui.jsx';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="mt-2 text-sm text-ink-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-sm text-ink-500">{footer}</p>
        </div>
        <Link to="/" className="text-xs text-ink-400 hover:text-ink-700">Back to home</Link>
      </div>
      <aside className="hidden bg-ink-900 p-12 text-ink-100 lg:flex lg:flex-col lg:justify-center">
        <div className="mx-auto max-w-md">
          <p className="font-display text-3xl font-semibold leading-snug text-white">See your resume the way a recruiter's screening software does.</p>
          <ul className="mt-8 space-y-4 text-sm text-ink-200">
            <li className="border-l-2 border-violet-400 pl-4">Upload a PDF or DOCX and pick the role you are applying for.</li>
            <li className="border-l-2 border-violet-400 pl-4">Get scores, missing skills and specific fixes in under a minute.</li>
            <li className="border-l-2 border-violet-400 pl-4">Every report is saved, so you can see your progress as you edit.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
