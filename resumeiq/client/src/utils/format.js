// SQLite stores UTC timestamps as "YYYY-MM-DD HH:MM:SS".
const toDate = (s) => new Date(String(s).replace(' ', 'T') + 'Z');
export const fmtDate = (s) => toDate(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtDateTime = (s) => toDate(s).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const scoreColor = (v) => (v >= 75 ? '#059669' : v >= 50 ? '#D97706' : '#E11D48');
export const scoreWord = (v) => (v >= 75 ? 'Strong' : v >= 50 ? 'Fair' : 'Needs work');
export const ROLES = ['Java Developer', 'Python Developer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Analyst', 'Data Scientist', 'AI/ML Engineer', 'Generative AI Engineer', 'Software Engineer', 'Business Analyst', 'Other'];
