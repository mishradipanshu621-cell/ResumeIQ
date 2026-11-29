// Runs the rule-based engine on a sample resume so you can check the analysis works without any server.
const { analyzeResume } = require('../services/ruleEngine');
const sample = `Asha Verma
asha.verma@example.com | +91 98765 43210 | github.com/ashaverma | linkedin.com/in/ashaverma

SUMMARY
Final year B.Tech student interested in web development.

EDUCATION
B.Tech in Computer Science, ABC Institute of Technology, 2022 - 2026, CGPA 8.2

SKILLS
JavaScript, React, Node.js, Express.js, MongoDB, HTML, CSS, Git, REST APIs

PROJECTS
Task Manager App
- Built a MERN task manager with JWT authentication used by 40 classmates
Weather Dashboard
- Developed a React dashboard consuming a REST API with responsive design

INTERNSHIP
Web Development Intern, XYZ Labs
- Developed reusable React components and reduced page load time by 25%

CERTIFICATIONS
Meta Front-End Developer Certificate`;
const r = analyzeResume(sample + '\n'.repeat(1) + 'x'.repeat(0), { jobRole: 'Full Stack Developer', jobDescription: 'We need a full stack developer with React, Node.js, SQL and Docker experience. Must have experience with REST APIs. Docker is required.' });
console.log(JSON.stringify({ engine: r.engine.type, scores: r.scores, candidate: r.candidate, skills: r.skills, jd: r.jd, sections: r.sections.map((s) => `${s.key}:${s.status}:${s.score}`), weaknesses: r.weaknesses, improvedSummary: r.improvedSummary, interviewQuestions: r.interviewQuestions }, null, 2));
