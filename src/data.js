// All the words on the page live here, so editing content never means touching layout code.

export const RESUME = '/assets/resume/Krishna_Kumar_Resume.pdf';
export const EMAIL = 'krishnakumarum7@gmail.com';

export const links = {
  linkedin: 'https://www.linkedin.com/in/krishna08-kumar',
  github: 'https://github.com/KrishK1996',
  instagram: 'https://www.instagram.com/_.krishna._7._/',
  worksettle: 'https://www.worksettle.com',
  paper: 'https://www.ijnrd.org/papers/IJNRD2412202.pdf',
};

export const glance = [
  ['Focus', 'Retrieval, LLM evaluation, deep learning'],
  ['Builds with', 'Python, FastAPI, NestJS, React, Flutter, AWS'],
  ['Education', 'B.Tech in Artificial Intelligence, CGPA 8.87'],
  ['Open to', 'AI and ML engineering roles'],
];

export const job = {
  title: 'AI Engineer',
  org: 'ClearFocus Consulting Services, Hyderabad',
  dates: 'Oct 2026 – present',
  points: [
    ['Grounded assistant.', 'Built a retrieval-augmented assistant over an admin-curated knowledge base: web scraping, chunking, embeddings, relevance-gated retrieval at a 0.65 threshold and reranking. It answers from its sources and declines rather than inventing.'],
    ['Evaluation.', 'Created an end-to-end evaluation harness of realistic user questions to measure answer fidelity. Fixed embedding batch-size limits and stale-task recovery in the indexing worker.'],
    ['Relevance scoring.', 'Engineered a neutral candidate–job relevance score from job descriptions, profiles and résumés, computed on demand and cached to cut LLM cost.'],
    ['LLM features.', 'Shipped AI text enhancement and job-description generation with provider-agnostic prompts across Groq, Gemini and OpenAI, with plan-based usage quotas.'],
    ['Across the stack.', 'Python and FastAPI AI services, NestJS and PostgreSQL APIs, a React admin portal, a Flutter app taken through Play Store release, Stripe subscriptions, and Docker deployments on AWS EC2 with Grafana, Loki and Prometheus.'],
  ],
  tags: 'Python, FastAPI, RAG, embeddings, Groq, Gemini, OpenAI, NestJS, PostgreSQL, React, Flutter, Docker, AWS',
};

export const projects = [
  { title: 'Grounded knowledge assistant', text: 'A retrieval-augmented chatbot that answers only from a curated knowledge base. When nothing clears the relevance threshold, it says so and points the user somewhere useful.', tags: 'Python, FastAPI, embeddings, reranking, Gemini, Groq', badge: 'In production at Worksettle' },
  { title: 'Candidate–job relevance engine', text: 'LLM-assisted scoring that weighs résumés and profiles against job descriptions, neutral to both sides and cheap to serve.', tags: 'LLMs, NestJS, PostgreSQL, caching', badge: 'In production at Worksettle' },
  { title: 'Resume analyzer', text: 'Extracts structured candidate information from PDF résumés with Gemini and PyMuPDF. Containerised with Docker and deployed on AWS EC2.', tags: 'Gemini, PyMuPDF, Streamlit, Docker, EC2', href: 'https://github.com/KrishK1996/Resume-Analyzer' },
  { title: 'Lung cancer detection', text: 'Deep learning on CT scans: transfer learning on 1,800+ CT images across four classes. Class balancing cut imbalance by 40% and tuning cut validation loss by 18%, reaching 92% accuracy, 91% precision and 89% recall.', tags: 'Deep learning, CNNs, MobileNetV2, InceptionV3, ResNet50', href: 'https://github.com/KrishK1996/Lung-Cancer-Detection-using-Deep-Learning-Models' },
  { title: 'Synthetic images with GANs', text: 'Trained on 5,000+ images. Resolved mode collapse and vanishing gradients for stable convergence within 150 epochs (generator loss 2.8 to 0.6).', tags: 'Deep learning, PyTorch, GANs', href: 'https://github.com/KrishK1996/GAN_Model_For_Art_Generation' },
  { title: 'Crop recommendation', text: 'Supervised ML on seven soil and climate features over 2,200+ samples. Cross-validated ensembles cut false recommendations by 18%, with responses under two seconds.', tags: 'scikit-learn, ensembles, Streamlit', href: 'https://github.com/KrishK1996/crop-recommendation-ai' },
];

// Colours nod to Gojo: blue, red, and the purple they make together.
export const skillGroups = [
  { id: 'llm', name: 'LLMs and retrieval', color: '#7cc7ff', note: 'Grounded answers, honest evaluation.', skills: ['RAG', 'Embeddings', 'Reranking', 'Prompt engineering', 'LLM evaluation', 'Groq', 'Gemini', 'OpenAI'] },
  { id: 'ml', name: 'Machine and deep learning', color: '#a487ff', note: 'From raw data to a trained model.', skills: ['Python', 'Deep learning', 'PyTorch', 'CNNs', 'Transfer learning', 'GANs', 'scikit-learn', 'Random forest', 'Feature engineering', 'Pandas', 'NumPy', 'Power BI'] },
  { id: 'backend', name: 'Backend', color: '#e8b46a', note: 'The services models live inside.', skills: ['FastAPI', 'Pydantic', 'NestJS', 'Node.js', 'TypeScript', 'PostgreSQL', 'Supabase', 'MongoDB', 'RabbitMQ', 'Stripe', 'SQL', 'Java'] },
  { id: 'frontend', name: 'Frontend and mobile', color: '#ff7468', note: 'Interfaces people actually use.', skills: ['React', 'Vite', 'Tailwind', 'Astro', 'Flutter', 'Streamlit'] },
  { id: 'iot', name: 'IoT and embedded', color: '#9be36a', note: 'Sensors in, live data out.', skills: ['IoT', 'NodeMCU ESP8266', 'Arduino IDE', 'DHT11', 'MQ-135', 'ThingSpeak', 'Blynk'] },
  { id: 'ops', name: 'Cloud and operations', color: '#5fe3c0', note: 'Shipped, watched and kept running.', skills: ['Docker', 'AWS EC2', 'Nginx', 'Grafana', 'Loki', 'Prometheus', 'Sentry', 'Git'] },
];

export const education = [
  { dates: '2022 – 2026', title: 'B.Tech, Artificial Intelligence', place: 'Vidya Jyothi Institute of Technology, CGPA 8.87' },
  { dates: '2020 – 2022', title: 'Intermediate', place: 'Sri Chaitanya Junior College, 86%' },
  { dates: 'Until 2020', title: 'Schooling', place: 'Gowtham Model School, CGPA 10.0' },
];

export const certs = ['AWS Machine Learning', 'Cisco Python Essentials 2', 'Cisco Data Analytics Essentials'];

export const leadership = {
  role: 'Sponsorship Head',
  text: 'Led sponsorships end to end: built partnerships, handled stakeholder communication and coordinated events.',
};
