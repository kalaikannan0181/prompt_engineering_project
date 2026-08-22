import { ExtractedSkill, SkillCategory, SkillSummaryMetrics } from '../types/skill.types';

export interface TaxonomySkillItem {
  canonicalName: string;
  category: SkillCategory;
  aliases: string[];
  defaultConfidence: number;
}

export const SKILL_TAXONOMY: TaxonomySkillItem[] = [
  // Programming Languages
  { canonicalName: 'JavaScript', category: 'Programming Languages', aliases: ['javascript', 'js', 'es6', 'es6+', 'ecmascript'], defaultConfidence: 94 },
  { canonicalName: 'TypeScript', category: 'Programming Languages', aliases: ['typescript', 'ts'], defaultConfidence: 95 },
  { canonicalName: 'Python', category: 'Programming Languages', aliases: ['python', 'python3', 'py'], defaultConfidence: 96 },
  { canonicalName: 'Java', category: 'Programming Languages', aliases: ['java', 'jdk', 'core java'], defaultConfidence: 92 },
  { canonicalName: 'C++', category: 'Programming Languages', aliases: ['c++', 'cpp'], defaultConfidence: 90 },
  { canonicalName: 'C#', category: 'Programming Languages', aliases: ['c#', 'c-sharp', 'csharp', '.net'], defaultConfidence: 89 },
  { canonicalName: 'C', category: 'Programming Languages', aliases: ['c language', '\\bc\\b'], defaultConfidence: 85 },
  { canonicalName: 'Go (Golang)', category: 'Programming Languages', aliases: ['golang', 'go language', '\\bgo\\b'], defaultConfidence: 91 },
  { canonicalName: 'Rust', category: 'Programming Languages', aliases: ['rust', 'rustlang'], defaultConfidence: 90 },
  { canonicalName: 'PHP', category: 'Programming Languages', aliases: ['php', 'php7', 'php8'], defaultConfidence: 88 },
  { canonicalName: 'Ruby', category: 'Programming Languages', aliases: ['ruby'], defaultConfidence: 86 },
  { canonicalName: 'Swift', category: 'Programming Languages', aliases: ['swift', 'swiftui', 'ios swift'], defaultConfidence: 88 },
  { canonicalName: 'Kotlin', category: 'Programming Languages', aliases: ['kotlin', 'android kotlin'], defaultConfidence: 89 },
  { canonicalName: 'R', category: 'Programming Languages', aliases: ['r language', '\\br\\b', 'r-project'], defaultConfidence: 85 },
  { canonicalName: 'SQL', category: 'Programming Languages', aliases: ['sql', 'pl/sql', 't-sql', 'structured query language'], defaultConfidence: 93 },
  { canonicalName: 'HTML5 / CSS3', category: 'Programming Languages', aliases: ['html', 'html5', 'css', 'css3', 'sass', 'scss'], defaultConfidence: 92 },
  { canonicalName: 'Bash / Shell', category: 'Programming Languages', aliases: ['bash', 'shell script', 'shell scripting', 'powershell', 'zsh'], defaultConfidence: 88 },
  { canonicalName: 'Dart', category: 'Programming Languages', aliases: ['dart'], defaultConfidence: 84 },
  { canonicalName: 'Scala', category: 'Programming Languages', aliases: ['scala'], defaultConfidence: 85 },

  // Frameworks & Libraries
  { canonicalName: 'React.js', category: 'Frameworks & Libraries', aliases: ['react', 'react.js', 'reactjs'], defaultConfidence: 96 },
  { canonicalName: 'Next.js', category: 'Frameworks & Libraries', aliases: ['next.js', 'nextjs', 'next'], defaultConfidence: 95 },
  { canonicalName: 'Node.js', category: 'Frameworks & Libraries', aliases: ['node.js', 'nodejs', 'node'], defaultConfidence: 95 },
  { canonicalName: 'Express.js', category: 'Frameworks & Libraries', aliases: ['express.js', 'expressjs', 'express'], defaultConfidence: 92 },
  { canonicalName: 'NestJS', category: 'Frameworks & Libraries', aliases: ['nestjs', 'nest.js'], defaultConfidence: 90 },
  { canonicalName: 'Vue.js', category: 'Frameworks & Libraries', aliases: ['vue', 'vue.js', 'vuejs', 'vue3'], defaultConfidence: 90 },
  { canonicalName: 'Angular', category: 'Frameworks & Libraries', aliases: ['angular', 'angularjs', 'angular 2+'], defaultConfidence: 89 },
  { canonicalName: 'Django', category: 'Frameworks & Libraries', aliases: ['django', 'django rest framework', 'drf'], defaultConfidence: 92 },
  { canonicalName: 'FastAPI', category: 'Frameworks & Libraries', aliases: ['fastapi', 'fast-api'], defaultConfidence: 93 },
  { canonicalName: 'Flask', category: 'Frameworks & Libraries', aliases: ['flask'], defaultConfidence: 89 },
  { canonicalName: 'Spring Boot', category: 'Frameworks & Libraries', aliases: ['spring boot', 'springboot', 'spring framework'], defaultConfidence: 93 },
  { canonicalName: 'Tailwind CSS', category: 'Frameworks & Libraries', aliases: ['tailwind', 'tailwindcss', 'tailwind css'], defaultConfidence: 94 },
  { canonicalName: 'PyTorch', category: 'Frameworks & Libraries', aliases: ['pytorch', 'torch'], defaultConfidence: 96 },
  { canonicalName: 'TensorFlow', category: 'Frameworks & Libraries', aliases: ['tensorflow', 'tf', 'keras'], defaultConfidence: 95 },
  { canonicalName: 'Scikit-Learn', category: 'Frameworks & Libraries', aliases: ['scikit-learn', 'sklearn', 'scikit'], defaultConfidence: 92 },
  { canonicalName: 'Hugging Face', category: 'Frameworks & Libraries', aliases: ['hugging face', 'huggingface', 'transformers'], defaultConfidence: 93 },
  { canonicalName: 'LangChain', category: 'Frameworks & Libraries', aliases: ['langchain', 'lang-chain'], defaultConfidence: 94 },
  { canonicalName: 'Pandas & NumPy', category: 'Frameworks & Libraries', aliases: ['pandas', 'numpy', 'scipy'], defaultConfidence: 92 },
  { canonicalName: 'OpenCV', category: 'Frameworks & Libraries', aliases: ['opencv', 'cv2'], defaultConfidence: 90 },
  { canonicalName: 'Redux Toolkit', category: 'Frameworks & Libraries', aliases: ['redux', 'redux toolkit', 'rtk', 'zustand', 'recoil'], defaultConfidence: 91 },
  { canonicalName: 'GraphQL', category: 'Frameworks & Libraries', aliases: ['graphql', 'apollo', 'relay'], defaultConfidence: 90 },
  { canonicalName: 'Jest / Cypress', category: 'Frameworks & Libraries', aliases: ['jest', 'cypress', 'mocha', 'chai', 'playwright', 'testing library'], defaultConfidence: 88 },
  { canonicalName: 'Bootstrap / Material UI', category: 'Frameworks & Libraries', aliases: ['bootstrap', 'material ui', 'mui', 'shadcn', 'chakra ui'], defaultConfidence: 87 },
  { canonicalName: 'Streamlit', category: 'Frameworks & Libraries', aliases: ['streamlit'], defaultConfidence: 89 },
  { canonicalName: 'Prisma ORM', category: 'Frameworks & Libraries', aliases: ['prisma', 'prisma orm', 'typeorm', 'hibernate', 'sqlalchemy'], defaultConfidence: 88 },

  // Databases
  { canonicalName: 'PostgreSQL', category: 'Databases', aliases: ['postgresql', 'postgres', 'psql'], defaultConfidence: 95 },
  { canonicalName: 'MongoDB', category: 'Databases', aliases: ['mongodb', 'mongo', 'mongoose'], defaultConfidence: 94 },
  { canonicalName: 'MySQL', category: 'Databases', aliases: ['mysql', 'mariadb'], defaultConfidence: 93 },
  { canonicalName: 'Redis', category: 'Databases', aliases: ['redis', 'redis cache'], defaultConfidence: 92 },
  { canonicalName: 'DynamoDB', category: 'Databases', aliases: ['dynamodb', 'aws dynamodb'], defaultConfidence: 90 },
  { canonicalName: 'SQLite', category: 'Databases', aliases: ['sqlite', 'sqlite3'], defaultConfidence: 88 },
  { canonicalName: 'Cassandra', category: 'Databases', aliases: ['cassandra', 'apache cassandra'], defaultConfidence: 86 },
  { canonicalName: 'Pinecone / Vector DB', category: 'Databases', aliases: ['pinecone', 'vector db', 'chromadb', 'milvus', 'weaviate', 'qdrant'], defaultConfidence: 92 },
  { canonicalName: 'Firebase / Supabase', category: 'Databases', aliases: ['firebase', 'firestore', 'supabase'], defaultConfidence: 90 },
  { canonicalName: 'Elasticsearch', category: 'Databases', aliases: ['elasticsearch', 'elastic search', 'opensearch'], defaultConfidence: 89 },
  { canonicalName: 'Oracle DB', category: 'Databases', aliases: ['oracle database', 'oracle db'], defaultConfidence: 87 },

  // Cloud/DevOps
  { canonicalName: 'Amazon Web Services (AWS)', category: 'Cloud/DevOps', aliases: ['aws', 'amazon web services', 'ec2', 's3', 'lambda', 'aws ecs', 'eks', 'sagemaker', 'cloudwatch'], defaultConfidence: 96 },
  { canonicalName: 'Docker', category: 'Cloud/DevOps', aliases: ['docker', 'containerization', 'containers', 'docker compose'], defaultConfidence: 95 },
  { canonicalName: 'Kubernetes', category: 'Cloud/DevOps', aliases: ['kubernetes', 'k8s', 'helm'], defaultConfidence: 94 },
  { canonicalName: 'Terraform', category: 'Cloud/DevOps', aliases: ['terraform', 'iac', 'infrastructure as code'], defaultConfidence: 93 },
  { canonicalName: 'CI/CD Pipelines', category: 'Cloud/DevOps', aliases: ['ci/cd', 'cicd', 'continuous integration', 'continuous deployment', 'jenkins', 'argo cd', 'argocd'], defaultConfidence: 92 },
  { canonicalName: 'GitHub Actions', category: 'Cloud/DevOps', aliases: ['github actions', 'gitlab ci'], defaultConfidence: 93 },
  { canonicalName: 'Linux Administration', category: 'Cloud/DevOps', aliases: ['linux', 'ubuntu', 'debian', 'centos', 'rhel', 'unix'], defaultConfidence: 91 },
  { canonicalName: 'Microsoft Azure', category: 'Cloud/DevOps', aliases: ['azure', 'microsoft azure', 'azure devops'], defaultConfidence: 90 },
  { canonicalName: 'Google Cloud (GCP)', category: 'Cloud/DevOps', aliases: ['gcp', 'google cloud', 'google cloud platform'], defaultConfidence: 89 },
  { canonicalName: 'Nginx / Traefik', category: 'Cloud/DevOps', aliases: ['nginx', 'traefik', 'apache', 'reverse proxy'], defaultConfidence: 89 },
  { canonicalName: 'Prometheus & Grafana', category: 'Cloud/DevOps', aliases: ['prometheus', 'grafana', 'datadog', 'elk stack', 'opentelemetry'], defaultConfidence: 90 },
  { canonicalName: 'Ansible', category: 'Cloud/DevOps', aliases: ['ansible'], defaultConfidence: 88 },
  { canonicalName: 'MLOps', category: 'Cloud/DevOps', aliases: ['mlops', 'mlflow', 'kubeflow', 'dvc'], defaultConfidence: 91 },

  // Tools
  { canonicalName: 'Git & GitHub', category: 'Tools', aliases: ['git', 'github', 'gitlab', 'bitbucket', 'version control'], defaultConfidence: 97 },
  { canonicalName: 'VS Code', category: 'Tools', aliases: ['vs code', 'vscode', 'visual studio code'], defaultConfidence: 95 },
  { canonicalName: 'Postman', category: 'Tools', aliases: ['postman', 'insomnia', 'api testing'], defaultConfidence: 94 },
  { canonicalName: 'Jira / Agile Boards', category: 'Tools', aliases: ['jira', 'confluence', 'trello', 'asana', 'notion'], defaultConfidence: 90 },
  { canonicalName: 'Figma', category: 'Tools', aliases: ['figma', 'ui/ux design', 'adobe xd'], defaultConfidence: 88 },
  { canonicalName: 'Vite / Webpack', category: 'Tools', aliases: ['vite', 'webpack', 'babel', 'turbopack', 'rollup'], defaultConfidence: 90 },
  { canonicalName: 'Jupyter Notebook', category: 'Tools', aliases: ['jupyter', 'jupyter notebook', 'google colab'], defaultConfidence: 92 },
  { canonicalName: 'IntelliJ IDEA', category: 'Tools', aliases: ['intellij', 'intellij idea', 'eclipse', 'pycharm', 'android studio'], defaultConfidence: 89 },
  { canonicalName: 'Tableau / Power BI', category: 'Tools', aliases: ['tableau', 'power bi', 'powerbi'], defaultConfidence: 88 },
  { canonicalName: 'Weights & Biases (W&B)', category: 'Tools', aliases: ['weights & biases', 'wandb', 'w&b'], defaultConfidence: 89 },

  // Soft Skills
  { canonicalName: 'Problem Solving', category: 'Soft Skills', aliases: ['problem solving', 'troubleshooting', 'analytical thinking', 'root cause analysis'], defaultConfidence: 92 },
  { canonicalName: 'Team Leadership & Mentoring', category: 'Soft Skills', aliases: ['leadership', 'team leadership', 'mentorship', 'mentoring', 'lead engineer', 'tech lead'], defaultConfidence: 91 },
  { canonicalName: 'Agile & Scrum', category: 'Soft Skills', aliases: ['agile', 'scrum', 'sprint planning', 'kanban', 'daily standup'], defaultConfidence: 93 },
  { canonicalName: 'Communication & Collaboration', category: 'Soft Skills', aliases: ['communication', 'collaboration', 'cross-functional', 'stakeholder management', 'presentation skills'], defaultConfidence: 90 },
  { canonicalName: 'Time Management', category: 'Soft Skills', aliases: ['time management', 'prioritization', 'multitasking'], defaultConfidence: 87 },
  { canonicalName: 'Critical Thinking', category: 'Soft Skills', aliases: ['critical thinking', 'decision making', 'strategic thinking'], defaultConfidence: 89 },
  { canonicalName: 'Fast Learner / Adaptability', category: 'Soft Skills', aliases: ['fast learner', 'quick learner', 'adaptability', 'flexibility', 'continuous learning'], defaultConfidence: 88 },

  // Other Skills
  { canonicalName: 'Microservices Architecture', category: 'Other Skills', aliases: ['microservices', 'microservices architecture', 'distributed systems', 'service oriented'], defaultConfidence: 93 },
  { canonicalName: 'RESTful APIs', category: 'Other Skills', aliases: ['rest api', 'restful api', 'restful', 'rest apis', 'web apis'], defaultConfidence: 95 },
  { canonicalName: 'System Design', category: 'Other Skills', aliases: ['system design', 'high level design', 'low level design', 'architecture design'], defaultConfidence: 92 },
  { canonicalName: 'Data Structures & Algorithms', category: 'Other Skills', aliases: ['data structures', 'algorithms', 'dsa', 'algorithm design'], defaultConfidence: 91 },
  { canonicalName: 'Object-Oriented Programming (OOP)', category: 'Other Skills', aliases: ['oop', 'object oriented programming', 'object-oriented design', 'ood'], defaultConfidence: 92 },
  { canonicalName: 'Natural Language Processing (NLP)', category: 'Other Skills', aliases: ['nlp', 'natural language processing', 'text processing', 'llm', 'llms', 'large language models'], defaultConfidence: 94 },
  { canonicalName: 'Generative AI & RAG', category: 'Other Skills', aliases: ['generative ai', 'genai', 'rag', 'retrieval-augmented generation', 'prompt engineering', 'fine-tuning'], defaultConfidence: 95 },
  { canonicalName: 'Computer Vision', category: 'Other Skills', aliases: ['computer vision', 'image processing', 'cnn'], defaultConfidence: 90 },
  { canonicalName: 'Unit Testing & TDD', category: 'Other Skills', aliases: ['unit testing', 'test-driven development', 'tdd', 'integration testing', 'e2e testing'], defaultConfidence: 90 },
  { canonicalName: 'WebSockets & Real-time', category: 'Other Skills', aliases: ['websockets', 'websocket', 'socket.io', 'real-time'], defaultConfidence: 89 },
  { canonicalName: 'Authentication (OAuth / JWT)', category: 'Other Skills', aliases: ['oauth', 'oauth 2.0', 'jwt', 'authentication', 'sso', 'pci-dss'], defaultConfidence: 90 },
  { canonicalName: 'Responsive Web Design', category: 'Other Skills', aliases: ['responsive design', 'responsive web design', 'mobile-first'], defaultConfidence: 91 },
];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Extracts a concise context snippet around the matched skill from the resume text.
 */
function findContextSnippet(text: string, matchedTerm: string): string {
  const lines = text.split(/\r?\n/);
  const lowerTerm = matchedTerm.toLowerCase();

  for (const line of lines) {
    const cleanLine = line.trim();
    if (cleanLine.length > 5 && cleanLine.toLowerCase().includes(lowerTerm)) {
      // Remove leading bullet characters
      const formatted = cleanLine.replace(/^[-•*–—\d.)\s]+/, '').trim();
      return formatted.length > 130 ? formatted.slice(0, 127) + '...' : formatted;
    }
  }

  // Fallback: search anywhere in text
  const idx = text.toLowerCase().indexOf(lowerTerm);
  if (idx !== -1) {
    const start = Math.max(0, idx - 40);
    const end = Math.min(text.length, idx + lowerTerm.length + 60);
    let snippet = text.substring(start, end).replace(/\s+/g, ' ').trim();
    if (start > 0) snippet = '...' + snippet;
    if (end < text.length) snippet = snippet + '...';
    return snippet;
  }

  return `Mentioned in candidate profile documentation`;
}

/**
 * Infers candidate's name and probable target role from raw text.
 */
function inferCandidateInfo(text: string): { candidateName?: string; candidateRole?: string } {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (lines.length === 0) return {};

  let candidateName = '';
  let candidateRole = '';

  // Look for prominent name in the first 3 lines
  for (let i = 0; i < Math.min(3, lines.length); i++) {
    const line = lines[i];
    if (line.includes('@') || line.includes('http') || line.includes('|') || line.length > 40) {
      continue;
    }
    if (/^[A-Za-z\s.'-]+$/.test(line) && line.split(' ').length >= 2 && line.split(' ').length <= 4) {
      candidateName = line;
      break;
    }
  }

  // Look for candidate title/role
  const roleKeywords = ['engineer', 'developer', 'scientist', 'architect', 'analyst', 'manager', 'lead', 'intern', 'specialist', 'administrator'];
  for (let i = 0; i < Math.min(8, lines.length); i++) {
    const lower = lines[i].toLowerCase();
    if (roleKeywords.some(rk => lower.includes(rk)) && lines[i] !== candidateName && lines[i].length < 60) {
      candidateRole = lines[i].split('|')[0].trim();
      break;
    }
  }

  return {
    candidateName: candidateName || undefined,
    candidateRole: candidateRole || undefined,
  };
}

/**
 * Core AI Skill Extractor: analyzes raw resume text against the taxonomy, calculates occurrences,
 * dynamically computes confidence scores, and organizes into structured categories.
 */
export function extractSkillsFromText(rawText: string): {
  skills: ExtractedSkill[];
  summary: SkillSummaryMetrics;
  candidateName?: string;
  candidateRole?: string;
} {
  const normalizedText = rawText.toLowerCase();
  const detectedSkills: ExtractedSkill[] = [];
  const processedNames = new Set<string>();

  const isSkillsSectionPresent = /(technical skills|skills|core competencies|technical competencies)/i.test(rawText);
  const isExperienceSectionPresent = /(experience|work experience|employment history|projects)/i.test(rawText);

  for (const item of SKILL_TAXONOMY) {
    if (processedNames.has(item.canonicalName)) continue;

    let totalOccurrences = 0;
    let matchedAlias = '';

    for (const alias of item.aliases) {
      let regex: RegExp;
      if (alias.startsWith('\\b') || alias.includes('\\b')) {
        regex = new RegExp(alias, 'gi');
      } else {
        regex = new RegExp(`\\b${escapeRegex(alias)}\\b`, 'gi');
      }

      const matches = normalizedText.match(regex);
      if (matches && matches.length > 0) {
        totalOccurrences += matches.length;
        if (!matchedAlias) matchedAlias = alias;
      }
    }

    if (totalOccurrences > 0) {
      processedNames.add(item.canonicalName);

      // Dynamic Confidence Scoring Formula
      let confidence = item.defaultConfidence;

      // Occurrence bonus
      if (totalOccurrences >= 4) {
        confidence = Math.min(99, confidence + 4);
      } else if (totalOccurrences >= 2) {
        confidence = Math.min(98, confidence + 2);
      } else {
        confidence = Math.max(72, confidence - 3);
      }

      // Bonus if present in structured sections
      if (isSkillsSectionPresent) confidence = Math.min(99, confidence + 1);
      if (isExperienceSectionPresent && totalOccurrences > 1) confidence = Math.min(99, confidence + 2);

      // Determine proficiency level
      let level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' = 'Intermediate';
      if (confidence >= 94 || totalOccurrences >= 3) {
        level = 'Expert';
      } else if (confidence >= 88 || totalOccurrences >= 2) {
        level = 'Advanced';
      } else if (confidence >= 75) {
        level = 'Intermediate';
      } else {
        level = 'Beginner';
      }

      const snippet = findContextSnippet(rawText, matchedAlias || item.canonicalName);

      detectedSkills.push({
        id: `skill-${item.canonicalName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
        name: item.canonicalName,
        category: item.category,
        confidence,
        occurrences: totalOccurrences,
        contextSnippet: snippet,
        level,
      });
    }
  }

  // Sort detected skills by confidence descending
  detectedSkills.sort((a, b) => b.confidence - a.confidence);

  const summary = calculateSummaryMetrics(detectedSkills);
  const candidateInfo = inferCandidateInfo(rawText);

  return {
    skills: detectedSkills,
    summary,
    candidateName: candidateInfo.candidateName,
    candidateRole: candidateInfo.candidateRole,
  };
}

/**
 * Computes summary analytics from a list of extracted skills.
 */
export function calculateSummaryMetrics(skills: ExtractedSkill[]): SkillSummaryMetrics {
  const categoryCounts: Record<SkillCategory, number> = {
    'Programming Languages': 0,
    'Frameworks & Libraries': 0,
    'Databases': 0,
    'Cloud/DevOps': 0,
    'Tools': 0,
    'Soft Skills': 0,
    'Other Skills': 0,
  };

  let totalConfidenceSum = 0;

  for (const skill of skills) {
    if (categoryCounts[skill.category] !== undefined) {
      categoryCounts[skill.category] += 1;
    } else {
      categoryCounts['Other Skills'] += 1;
    }
    totalConfidenceSum += skill.confidence;
  }

  const totalSkills = skills.length;
  const softCount = categoryCounts['Soft Skills'] || 0;
  const technicalCount = totalSkills - softCount;
  const averageConfidence = totalSkills > 0 ? Math.round(totalConfidenceSum / totalSkills) : 0;

  // Find top category
  let topCategory: SkillCategory = 'Programming Languages';
  let maxCount = -1;
  (Object.entries(categoryCounts) as [SkillCategory, number][]).forEach(([cat, count]) => {
    if (count > maxCount) {
      maxCount = count;
      topCategory = cat;
    }
  });

  return {
    totalSkills,
    categoryCounts,
    technicalCount,
    softCount,
    averageConfidence,
    topCategory,
  };
}
