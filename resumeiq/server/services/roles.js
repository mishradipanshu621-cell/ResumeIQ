// Skill dictionary and role profiles used by the rule-based engine.
// Each entry: canonical name -> list of lowercase aliases found in resumes.
const TECH = {
  'Java': ['java'], 'Spring Boot': ['spring boot', 'springboot'], 'Spring Security': ['spring security'], 'Hibernate': ['hibernate'], 'JPA': ['jpa'], 'Maven': ['maven'],
  'Python': ['python'], 'Django': ['django'], 'Flask': ['flask'], 'FastAPI': ['fastapi'],
  'JavaScript': ['javascript', 'js', 'es6'], 'TypeScript': ['typescript'], 'React': ['react', 'react.js', 'reactjs'], 'Angular': ['angular'], 'Vue': ['vue', 'vue.js'], 'Next.js': ['next.js', 'nextjs'],
  'HTML': ['html', 'html5'], 'CSS': ['css', 'css3'], 'Tailwind CSS': ['tailwind', 'tailwind css'], 'Bootstrap': ['bootstrap'], 'Redux': ['redux'], 'Responsive Design': ['responsive design', 'responsive web design'], 'Figma': ['figma'],
  'Node.js': ['node.js', 'nodejs'], 'Express.js': ['express.js', 'expressjs', 'express js'], 'REST APIs': ['rest api', 'rest apis', 'restful', 'restful api', 'restful apis'], 'GraphQL': ['graphql'], 'Microservices': ['microservices'], 'JWT': ['jwt'], 'Authentication': ['authentication', 'oauth'],
  'SQL': ['sql'], 'MySQL': ['mysql'], 'PostgreSQL': ['postgresql', 'postgres'], 'MongoDB': ['mongodb', 'mongo db'], 'SQLite': ['sqlite'], 'Redis': ['redis'],
  'C++': ['c++'], 'C#': ['c#'], '.NET': ['.net', 'asp.net', 'dotnet'],
  'Git': ['git'], 'GitHub': ['github'], 'Docker': ['docker'], 'Kubernetes': ['kubernetes', 'k8s'], 'AWS': ['aws', 'amazon web services'], 'Azure': ['azure'], 'GCP': ['gcp', 'google cloud'], 'CI/CD': ['ci/cd', 'ci cd', 'jenkins', 'github actions'], 'Linux': ['linux'], 'Postman': ['postman'],
  'Data Structures': ['data structures', 'dsa'], 'Algorithms': ['algorithms'], 'OOP': ['oop', 'oops', 'object oriented', 'object-oriented'], 'System Design': ['system design'], 'Unit Testing': ['unit testing', 'junit', 'jest', 'pytest'],
  'Pandas': ['pandas'], 'NumPy': ['numpy'], 'Matplotlib': ['matplotlib'], 'Seaborn': ['seaborn'], 'Scikit-learn': ['scikit-learn', 'sklearn', 'scikit learn'], 'TensorFlow': ['tensorflow'], 'PyTorch': ['pytorch'], 'Keras': ['keras'],
  'Machine Learning': ['machine learning'], 'Deep Learning': ['deep learning'], 'NLP': ['nlp', 'natural language processing'], 'Computer Vision': ['computer vision', 'opencv'], 'Statistics': ['statistics', 'statistical analysis'], 'Feature Engineering': ['feature engineering'],
  'Data Visualization': ['data visualization', 'data visualisation'], 'Power BI': ['power bi', 'powerbi'], 'Tableau': ['tableau'], 'Excel': ['excel', 'microsoft excel', 'ms excel'], 'ETL': ['etl'],
  'LLMs': ['llm', 'llms', 'large language models'], 'Prompt Engineering': ['prompt engineering'], 'LangChain': ['langchain'], 'RAG': ['rag', 'retrieval augmented generation', 'retrieval-augmented generation'], 'OpenAI API': ['openai'], 'Gemini API': ['gemini'], 'Hugging Face': ['hugging face', 'huggingface'], 'Vector Databases': ['vector database', 'vector databases', 'faiss', 'pinecone', 'chromadb'],
  'Agile': ['agile', 'scrum'], 'JIRA': ['jira'], 'Requirements Gathering': ['requirements gathering', 'requirement analysis', 'requirements analysis'], 'Business Analysis': ['business analysis'], 'Stakeholder Management': ['stakeholder management', 'stakeholders'], 'UML': ['uml'], 'Documentation': ['documentation'],
};
const SOFT = {
  'Communication': ['communication', 'communicated'], 'Teamwork': ['teamwork', 'team player', 'collaboration', 'collaborated'], 'Leadership': ['leadership', 'led a team', 'team lead'],
  'Problem Solving': ['problem solving', 'problem-solving'], 'Time Management': ['time management'], 'Adaptability': ['adaptability', 'adaptable'], 'Critical Thinking': ['critical thinking'], 'Analytical Thinking': ['analytical'],
};

const P = (title, description, skills) => ({ title, description, skills });
const ROLES = {
  'Java Developer': { core: ['Java', 'OOP', 'Spring Boot', 'SQL', 'REST APIs', 'Git', 'Data Structures'], extra: ['Hibernate', 'JPA', 'Maven', 'MySQL', 'Microservices', 'Unit Testing', 'Docker', 'Spring Security'],
    projects: [P('Library Management REST API', 'Build a Spring Boot API with JWT login, role-based access and MySQL storage, plus unit tests.', ['Spring Boot', 'JWT', 'MySQL', 'Unit Testing']), P('Online Exam Portal', 'Create a multi-user exam system with Hibernate/JPA entities, timed quizzes and result reports.', ['Hibernate', 'JPA', 'SQL'])],
    questions: ['How does the JVM manage memory, and how would you find a memory leak?', 'Explain the difference between HashMap and ConcurrentHashMap.', 'How does Spring Boot auto-configuration work?'] },
  'Python Developer': { core: ['Python', 'OOP', 'SQL', 'Git', 'REST APIs', 'Data Structures'], extra: ['Flask', 'Django', 'FastAPI', 'Unit Testing', 'PostgreSQL', 'Docker', 'Linux'],
    projects: [P('Expense Tracker API', 'Build a FastAPI service with PostgreSQL, authentication and pytest coverage.', ['FastAPI', 'PostgreSQL', 'Unit Testing']), P('Web Scraper with Scheduler', 'Collect and clean public data, store it in SQL and expose it through a small dashboard.', ['Python', 'SQL', 'Flask'])],
    questions: ['What is the difference between a list, tuple and set in Python? When would you use each?', 'Explain decorators and generators with a use case.', 'How would you structure and test a Flask or Django service?'] },
  'Frontend Developer': { core: ['HTML', 'CSS', 'JavaScript', 'React', 'Git', 'Responsive Design'], extra: ['TypeScript', 'Tailwind CSS', 'Redux', 'REST APIs', 'Figma', 'Unit Testing', 'Next.js'],
    projects: [P('Portfolio with a CMS-style Blog', 'Build a responsive React site that loads posts from a REST API and scores well on Lighthouse.', ['React', 'REST APIs', 'Responsive Design']), P('Kanban Task Board', 'Create a drag-and-drop board with state management and persisted data.', ['React', 'Redux', 'TypeScript'])],
    questions: ['Explain how the virtual DOM works and why keys matter in lists.', 'How do you make a page accessible and fast on mobile?', 'What is the difference between useEffect and useMemo?'] },
  'Backend Developer': { core: ['SQL', 'REST APIs', 'Git', 'Authentication', 'Data Structures'], extra: ['Node.js', 'Express.js', 'Python', 'Java', 'PostgreSQL', 'MongoDB', 'Docker', 'Redis', 'Microservices', 'Unit Testing', 'CI/CD'],
    projects: [P('URL Shortener with Analytics', 'Design the API, database schema, caching and rate limiting; deploy it with Docker.', ['REST APIs', 'Redis', 'Docker']), P('Order Management Service', 'Build CRUD APIs with authentication, validation, pagination and automated tests.', ['Authentication', 'SQL', 'Unit Testing'])],
    questions: ['How would you design pagination and rate limiting for a public API?', 'Explain database indexing and when an index can hurt performance.', 'How do you handle authentication and authorization in an API?'] },
  'Full Stack Developer': { core: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'SQL', 'REST APIs', 'Git'], extra: ['Express.js', 'MongoDB', 'PostgreSQL', 'TypeScript', 'Docker', 'JWT', 'Unit Testing', 'CI/CD', 'Tailwind CSS'],
    projects: [P('Job Application Tracker', 'Full stack app with login, REST API, relational database and a dashboard with charts.', ['React', 'Node.js', 'SQL', 'JWT']), P('Real-time Chat with Rooms', 'Implement WebSocket messaging, message history and user presence.', ['Node.js', 'React', 'MongoDB'])],
    questions: ['Walk me through what happens from a button click in React to a row saved in your database.', 'How do you secure a JWT-based login flow?', 'How would you deploy and monitor a full stack app?'] },
  'Data Analyst': { core: ['SQL', 'Excel', 'Python', 'Data Visualization', 'Statistics'], extra: ['Pandas', 'NumPy', 'Power BI', 'Tableau', 'Matplotlib', 'ETL', 'Communication'],
    projects: [P('Sales Performance Dashboard', 'Clean a public sales dataset with SQL/Pandas and publish an interactive Power BI or Tableau dashboard.', ['SQL', 'Power BI', 'Data Visualization']), P('Customer Churn Analysis', 'Explore churn drivers, present findings with charts and recommend actions.', ['Pandas', 'Statistics', 'Matplotlib'])],
    questions: ['How would you find and handle duplicates and outliers in a dataset?', 'Explain the difference between INNER JOIN and LEFT JOIN with an example.', 'How do you decide which chart suits a business question?'] },
  'Data Scientist': { core: ['Python', 'Machine Learning', 'Statistics', 'Pandas', 'NumPy', 'SQL', 'Scikit-learn'], extra: ['Deep Learning', 'Feature Engineering', 'TensorFlow', 'PyTorch', 'Matplotlib', 'Data Visualization', 'NLP'],
    projects: [P('House Price Prediction with Model Comparison', 'Compare several regression models, tune them with cross-validation and explain feature importance.', ['Scikit-learn', 'Feature Engineering', 'Statistics']), P('Customer Segmentation', 'Cluster customers, validate the segments and present business insights.', ['Machine Learning', 'Pandas', 'Data Visualization'])],
    questions: ['Explain the bias-variance trade-off.', 'How do you handle class imbalance?', 'How would you choose evaluation metrics for a fraud-detection model?'] },
  'AI/ML Engineer': { core: ['Python', 'Machine Learning', 'Deep Learning', 'Scikit-learn', 'NumPy', 'Git'], extra: ['TensorFlow', 'PyTorch', 'Keras', 'NLP', 'Computer Vision', 'Docker', 'FastAPI', 'Pandas', 'Hugging Face'],
    projects: [P('Image Classifier Served via API', 'Train a CNN, evaluate it properly and serve predictions through a FastAPI endpoint in Docker.', ['PyTorch', 'FastAPI', 'Docker', 'Computer Vision']), P('Text Classification Pipeline', 'Fine-tune or train a model on a public dataset and report precision, recall and error analysis.', ['NLP', 'Hugging Face', 'Scikit-learn'])],
    questions: ['How do you detect and reduce overfitting in a neural network?', 'Explain backpropagation in simple terms.', 'How would you deploy a trained model and monitor it?'] },
  'Generative AI Engineer': { core: ['Python', 'LLMs', 'Prompt Engineering', 'RAG', 'REST APIs', 'Git'], extra: ['LangChain', 'OpenAI API', 'Gemini API', 'Vector Databases', 'Hugging Face', 'NLP', 'FastAPI', 'Docker', 'Deep Learning'],
    projects: [P('Document Q&A with RAG', 'Chunk and embed PDFs, store vectors, retrieve context and answer with citations; evaluate answer quality.', ['RAG', 'Vector Databases', 'LLMs']), P('Prompted Support Assistant', 'Build a chat assistant with structured JSON outputs, guardrails and a prompt test set.', ['Prompt Engineering', 'Gemini API', 'FastAPI'])],
    questions: ['How does retrieval-augmented generation reduce hallucinations, and where does it still fail?', 'How would you evaluate the quality of an LLM application?', 'What are trade-offs between prompting, RAG and fine-tuning?'] },
  'Software Engineer': { core: ['Data Structures', 'Algorithms', 'OOP', 'Git', 'SQL', 'REST APIs'], extra: ['Java', 'Python', 'JavaScript', 'System Design', 'Unit Testing', 'Docker', 'CI/CD', 'Agile', 'Linux'],
    projects: [P('Task Scheduler Service', 'Design, implement and test a service with a clean API, persistence and documentation.', ['OOP', 'REST APIs', 'Unit Testing']), P('Algorithm Visualizer', 'Build an interactive tool that animates sorting and graph algorithms.', ['Algorithms', 'Data Structures', 'JavaScript'])],
    questions: ['Explain the time complexity of common operations on arrays, hash maps and trees.', 'How do you debug a bug you cannot reproduce locally?', 'Describe how you would design a simple URL shortener.'] },
  'Business Analyst': { core: ['Requirements Gathering', 'SQL', 'Excel', 'Communication', 'Business Analysis', 'Stakeholder Management'], extra: ['JIRA', 'Agile', 'UML', 'Power BI', 'Tableau', 'Documentation', 'Analytical Thinking'],
    projects: [P('Requirements Pack for a Campus App', 'Write a BRD, user stories, process flow and acceptance criteria for a real campus need.', ['Requirements Gathering', 'UML', 'Documentation']), P('KPI Dashboard for a Small Business', 'Define KPIs, analyse sample data in SQL/Excel and present insights to a stakeholder.', ['SQL', 'Excel', 'Power BI'])],
    questions: ['How do you prioritise requirements when stakeholders disagree?', 'Explain the difference between functional and non-functional requirements.', 'How would you validate that a delivered feature meets the business need?'] },
};

const ALIASES = [
  [/java\b(?!script)/i, 'Java Developer'], [/python/i, 'Python Developer'], [/front.?end|react|angular|vue|ui developer|web developer/i, 'Frontend Developer'], [/back.?end|api|server/i, 'Backend Developer'],
  [/full.?stack|mern|mean/i, 'Full Stack Developer'], [/gen(erative)?\s?ai|llm|prompt/i, 'Generative AI Engineer'], [/ai|ml|machine learning|deep learning/i, 'AI/ML Engineer'], [/data scien/i, 'Data Scientist'],
  [/data analy|bi |power bi|tableau|analytics/i, 'Data Analyst'], [/business analy|product analyst|functional analyst/i, 'Business Analyst'],
];

// Maps a role name typed by the user to the closest known profile.
function resolveRole(role) {
  const label = (role || '').trim() || 'Software Engineer';
  if (ROLES[label]) return { label, profile: ROLES[label], matchedTo: label, exact: true };
  for (const [re, key] of ALIASES) if (re.test(label)) return { label, profile: ROLES[key], matchedTo: key, exact: false };
  return { label, profile: ROLES['Software Engineer'], matchedTo: 'Software Engineer', exact: false };
}

module.exports = { TECH, SOFT, ROLES, resolveRole };
