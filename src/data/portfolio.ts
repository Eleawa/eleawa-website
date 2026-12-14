export interface ViewMeta {
  id: string;
  title: string;
  index: string;
  tagline: string;
  formula: string;
}

export interface AboutPillar {
  index: string;
  title: string;
  description: string;
  icon: 'network' | 'chip' | 'server';
}

export interface SkillItem {
  name: string;
  href: string;
  iconUrl?: string;
  invert?: boolean;
  svgIcon?: 'cuda' | 'langchain' | 'seaborn';
}

export interface ProjectItem {
  index: string;
  title: string;
  paragraphs: string[];
  focus: string;
  stack: string;
  tags: string[];
  repoUrl: string;
}

export interface ServiceItem {
  index: string;
  title: string;
  description: string;
  tags: string[];
  icon: 'network' | 'chart' | 'code' | 'chat';
}

export const SITE = {
  name: 'Ahmed Eleawa',
  title: 'Ahmed Eleawa | Software Engineer / ML Engineer',
  description:
    'Ahmed Eleawa — Software Engineer / ML Engineer focused on AI R&D, low-level systems, and backend engineering.',
  ogDescription:
    'AI R&D, low-level systems, and backend engineering projects by Ahmed Eleawa.',
  canonical: 'https://eleawa.github.io/eleawa-website/',
  email: 'eleawap@gmail.com',
  github: 'https://github.com/Eleawa/',
  linkedin: 'https://www.linkedin.com/in/ahmed-eleawa/',
  subtitle:
    'Software Engineer / ML Engineer — I build intelligent systems, fast backends, and low-level weird stuff.',
};

export const VIEWS: ViewMeta[] = [
  { id: 'home', title: 'Home', index: '01', tagline: 'Introduction & terminal', formula: 'e^{iπ} + 1 = 0' },
  { id: 'about', title: 'About', index: '02', tagline: 'AI R&D · Systems · Backend', formula: '∇_θ L(θ) = 0' },
  { id: 'skills', title: 'Skills', index: '03', tagline: '26 core technologies', formula: 'softmax(QKᵀ / √d_k) V' },
  { id: 'projects', title: 'Projects', index: '04', tagline: 'Selected ML & vision work', formula: 'f′(x) = lim (f(x+h)−f(x))/h' },
  { id: 'volunteering', title: 'Volunteering', index: '05', tagline: 'GDG on Campus instructor', formula: '∑ xⁿ / n! = eˣ' },
  { id: 'services', title: 'Services', index: '06', tagline: 'ML, pipelines, APIs & mentoring', formula: '∫ₐᵇ f(x) dx' },
  { id: 'contact', title: 'Contact', index: '07', tagline: 'Compose a direct note', formula: 'P(A | B) = P(B | A)P(A) / P(B)' },
];

export const MARQUEE_ITEMS = [
  'PYTHON',
  'PYTORCH',
  'REACT',
  'NEXT.JS',
  'TAILWIND CSS',
  'POSTGRESQL',
  'RUST',
  'CUDA',
  'FASTAPI',
  'TENSORFLOW',
  'SCIKIT-LEARN',
  'NGINX',
];

export const ABOUT_PILLARS: AboutPillar[] = [
  {
    index: '01',
    title: 'AI R&D',
    icon: 'network',
    description:
      'I focus on artificial intelligence research and development, particularly deep learning and model behavior. I enjoy exploring how learning systems work, experimenting with ideas, and building intelligent systems that can generalize and adapt.',
  },
  {
    index: '02',
    title: 'Low-Level & Systems',
    icon: 'chip',
    description:
      'I’m interested in low-level programming, performance, and how software interacts with hardware. I work with languages like C and Rust, and I’m exploring areas such as memory management, concurrency, and GPU computation.',
  },
  {
    index: '03',
    title: 'Software Engineering',
    icon: 'server',
    description:
      'I build backend systems and applications with a focus on clean architecture, scalability, and efficiency. I enjoy designing structured, maintainable systems and connecting high-level logic with practical implementations.',
  },
];

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@master/icons';

export const SKILLS: SkillItem[] = [
  { name: 'Python', href: 'https://www.python.org/', iconUrl: `${DEVICON}/python/python-original.svg` },
  { name: 'SQL', href: 'https://www.sqlite.org/index.html', iconUrl: `${DEVICON}/sqlite/sqlite-original.svg` },
  { name: 'C', href: 'https://en.cppreference.com/w/c', iconUrl: `${DEVICON}/c/c-original.svg` },
  { name: 'C++', href: 'https://en.cppreference.com/w/cpp', iconUrl: `${DEVICON}/cplusplus/cplusplus-original.svg` },
  { name: 'Rust', href: 'https://www.rust-lang.org/', iconUrl: `${DEVICON}/rust/rust-original.svg`, invert: true },
  { name: 'CUDA', href: 'https://developer.nvidia.com/cuda-zone', svgIcon: 'cuda' },
  { name: 'Numpy', href: 'https://numpy.org/', iconUrl: `${DEVICON}/numpy/numpy-original.svg` },
  { name: 'Pandas', href: 'https://pandas.pydata.org/', iconUrl: `${DEVICON}/pandas/pandas-original.svg`, invert: true },
  { name: 'Scikit-learn', href: 'https://scikit-learn.org/', iconUrl: `${DEVICON}/scikitlearn/scikitlearn-original.svg` },
  { name: 'Pytorch', href: 'https://pytorch.org/', iconUrl: `${DEVICON}/pytorch/pytorch-original.svg` },
  { name: 'TensorFlow', href: 'https://www.tensorflow.org/', iconUrl: `${DEVICON}/tensorflow/tensorflow-original.svg` },
  { name: 'LangChain', href: 'https://www.langchain.com/', svgIcon: 'langchain' },
  { name: 'Matplotlib', href: 'https://matplotlib.org/', iconUrl: `${DEVICON}/matplotlib/matplotlib-original.svg` },
  { name: 'Seaborn', href: 'https://seaborn.pydata.org/', svgIcon: 'seaborn' },
  { name: 'Redis', href: 'https://redis.io/', iconUrl: `${DEVICON}/redis/redis-original.svg` },
  { name: 'HTML/CSS', href: 'https://developer.mozilla.org/en-US/docs/Web/HTML', iconUrl: `${DEVICON}/html5/html5-original.svg` },
  { name: 'JavaScript', href: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', iconUrl: `${DEVICON}/javascript/javascript-original.svg` },
  { name: 'Node.js', href: 'https://nodejs.org/', iconUrl: `${DEVICON}/nodejs/nodejs-original.svg` },
  { name: 'React', href: 'https://react.dev/', iconUrl: `${DEVICON}/react/react-original.svg` },
  { name: 'Next.js', href: 'https://nextjs.org/', iconUrl: `${DEVICON}/nextjs/nextjs-original.svg`, invert: true },
  { name: 'Tailwind CSS', href: 'https://tailwindcss.com/', iconUrl: `${DEVICON}/tailwindcss/tailwindcss-original.svg` },
  { name: 'FastAPI', href: 'https://fastapi.tiangolo.com/', iconUrl: `${DEVICON}/fastapi/fastapi-original.svg` },
  { name: 'Flask', href: 'https://flask.palletsprojects.com/', iconUrl: `${DEVICON}/flask/flask-original.svg`, invert: true },
  { name: 'Django', href: 'https://www.djangoproject.com/', iconUrl: `${DEVICON}/django/django-plain.svg`, invert: true },
  { name: 'PostgreSQL', href: 'https://www.postgresql.org/', iconUrl: `${DEVICON}/postgresql/postgresql-original.svg` },
  { name: 'Nginx', href: 'https://nginx.org/', iconUrl: `${DEVICON}/nginx/nginx-original.svg` },
];

export const PROJECTS: ProjectItem[] = [
  {
    index: '01',
    title: 'EUROSAT Land Type Classification',
    paragraphs: [
      'A deep learning-based image classification system built on the EuroSAT dataset to identify land-use categories from satellite imagery. The project applies convolutional neural networks to extract spatial features and classify different terrain types.',
      'The system focuses on data preprocessing, model training, and evaluation, exploring how deep learning models learn representations from high-dimensional visual data and generalize across different land patterns.',
    ],
    focus: 'Image classification, representation learning',
    stack: 'Python, PyTorch, Computer Vision',
    tags: ['PyTorch', 'CNNs', 'EuroSAT'],
    repoUrl: 'https://github.com/Eleawa',
  },
  {
    index: '02',
    title: 'Wav2Lip + AnimateDiff Pipeline',
    paragraphs: [
      'A custom pipeline combining Wav2Lip and AnimateDiff to generate synchronized lip movements and animated video outputs from audio inputs. The system integrates speech-driven facial animation with generative diffusion models to produce temporally coherent and realistic results.',
      'The pipeline focuses on aligning audio features with visual generation while maintaining consistency across frames, exploring the intersection of audio-visual synchronization and generative modeling techniques.',
    ],
    focus: 'Audio-visual synchronization, generative video models',
    stack: 'Python, PyTorch, Diffusion Models, Audio Processing',
    tags: ['Diffusion', 'Wav2Lip', 'Video Gen'],
    repoUrl: 'https://github.com/Eleawa',
  },
];

export const VOLUNTEERING = {
  badge: 'Instructor',
  role: 'Data Analysis & AI Instructor — GDG on Campus',
  org: 'Modern Academy in Maadi, Department of Computer Science',
  description:
    'I teach data analysis and AI — from Python and data wrangling to machine learning fundamentals — helping students go from theory to hands-on projects.',
  tags: ['Teaching', 'Data Analysis', 'Machine Learning'],
  gdgUrl:
    'https://gdg.community.dev/gdg-on-campus-modern-academy-in-maadi-department-of-computer-science-maadi-egypt',
  academyUrl: 'https://mng.modern-academy.edu.eg/',
};

export const SERVICES: ServiceItem[] = [
  {
    index: '01',
    icon: 'network',
    title: 'ML Model Development',
    description:
      'Custom models designed, trained, and evaluated around your data — from baselines to production-minded pipelines.',
    tags: ['PyTorch', 'Fine-tuning', 'Evaluation'],
  },
  {
    index: '02',
    icon: 'chart',
    title: 'Data Analysis & Pipelines',
    description:
      'Exploratory analysis, cleaning, and ETL that turn raw data into decisions — with clear visuals and reports.',
    tags: ['Pandas', 'ETL', 'Dashboards'],
  },
  {
    index: '03',
    icon: 'code',
    title: 'Backend Development',
    description:
      'Fast, clean APIs and services with FastAPI or Django — backed by PostgreSQL, Redis, and Nginx.',
    tags: ['FastAPI', 'PostgreSQL', 'Nginx'],
  },
  {
    index: '04',
    icon: 'chat',
    title: 'AI Tutoring & Mentoring',
    description:
      '1-on-1 or group sessions on Python, data analysis, and machine learning — theory tied to hands-on projects.',
    tags: ['Python', 'ML Basics', 'Projects'],
  },
];
