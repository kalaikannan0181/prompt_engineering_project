export interface SampleResume {
  id: string;
  title: string;
  role: string;
  level: string;
  description: string;
  content: string;
}

export const SAMPLE_RESUMES: SampleResume[] = [
  {
    id: 'fullstack',
    title: 'Senior Full Stack Engineer',
    role: 'Full Stack Web Developer',
    level: 'Senior (5+ yrs)',
    description: 'React, Node.js, TypeScript, PostgreSQL, AWS, Docker, Microservices, System Design',
    content: `ALEX RIVERA
alex.rivera@example.com | +1 (555) 234-5678 | San Francisco, CA | github.com/alexrivera | linkedin.com/in/alexrivera

PROFESSIONAL SUMMARY
Dynamic and results-driven Senior Full Stack Developer with over 6 years of experience architecting and building high-traffic, scalable web applications. Proven track record in TypeScript, React, Next.js, Node.js, GraphQL, and microservices architecture deployed on AWS and Docker environments. Adept at agile leadership, cross-functional collaboration, and technical mentoring.

TECHNICAL SKILLS
- Programming Languages: JavaScript (ES6+), TypeScript, Python, Java, SQL, HTML5, CSS3/Sass
- Frameworks & Libraries: React.js, Next.js, Redux Toolkit, Node.js, Express.js, NestJS, Tailwind CSS, Material UI, Jest, Cypress
- Databases: PostgreSQL, MongoDB, Redis, MySQL, DynamoDB, Prisma ORM
- Cloud & DevOps: Amazon Web Services (AWS - EC2, S3, Lambda, ECS, CloudFront), Docker, Kubernetes, GitHub Actions, CI/CD pipelines, Nginx, Linux
- Tools: Git, GitHub, VS Code, Postman, Jira, Figma, Webpack, Vite, npm/yarn
- Other Competencies: Microservices, RESTful APIs, GraphQL, System Design, WebSockets, OAuth 2.0, Agile Scrum, Test-Driven Development (TDD)

PROFESSIONAL EXPERIENCE
Senior Full Stack Engineer | Apex Cloud Solutions, San Francisco, CA
March 2022 – Present
- Spearheaded the end-to-end modernization of the core SaaS platform utilizing Next.js, TypeScript, and Node.js microservices, boosting page load speeds by 42% and serving over 1.2M daily active users.
- Designed distributed PostgreSQL and Redis caching database layers, decreasing query latency by 65% under peak traffic loads.
- Containerized applications using Docker and orchestrated multi-region zero-downtime deployment pipelines with Kubernetes and AWS ECS.
- Mentored a high-performing squad of 8 frontend and backend software engineers through code reviews, technical pair programming, and architectural design sprints.

Full Stack Software Engineer | Horizon Fintech Labs, Austin, TX
July 2019 – February 2022
- Developed secure financial transaction processing workflows with React, Express.js, and MongoDB, complying strictly with PCI-DSS guidelines.
- Integrated third-party payment gateways (Stripe, Plaid) using REST APIs and Webhook listeners.
- Automated end-to-end integration test suites with Cypress and Jest, maintaining 92% unit test coverage across all microservices.

SOFT SKILLS
Technical Team Leadership, Agile / Scrum Methodology, Strategic Problem Solving, Excellent Communication, Cross-Functional Collaboration, Time Management, Code Review Mentorship.

EDUCATION
Bachelor of Science in Computer Science | University of California, Berkeley (2015 – 2019)
`,
  },
  {
    id: 'aiml',
    title: 'AI / Machine Learning Engineer',
    role: 'AI & Data Science Engineer',
    level: 'Mid-Senior (4 yrs)',
    description: 'Python, PyTorch, TensorFlow, Scikit-Learn, LangChain, Hugging Face, MLOps, AWS SageMaker',
    content: `PRIYA SHARMA
priya.sharma@aimail.com | +1 (555) 987-6543 | New York, NY | github.com/priyasharma-ai | huggingface.co/psharma

PROFESSIONAL SUMMARY
Innovative Machine Learning Engineer specializing in Natural Language Processing (NLP), Computer Vision, and Generative AI systems. Extensive hands-on experience designing, training, and deploying deep neural networks using Python, PyTorch, Hugging Face Transformers, and LLM orchestration with LangChain. Experienced in scalable MLOps pipelines on AWS SageMaker and MLflow.

TECHNICAL SKILLS
- Programming Languages: Python, R, C++, SQL, Bash scripting
- Frameworks & Libraries: PyTorch, TensorFlow, Keras, Scikit-Learn, Hugging Face Transformers, LangChain, LlamaIndex, Pandas, NumPy, OpenCV, FastAPI, Streamlit
- Databases: PostgreSQL, MongoDB, Pinecone (Vector DB), ChromaDB, Milvus, Redis
- Cloud & DevOps / MLOps: AWS (SageMaker, S3, EC2), MLflow, Docker, Kubernetes, DVC (Data Version Control), Kubeflow, GitHub Actions, Linux
- Tools: Git, Jupyter Notebook, VS Code, Weights & Biases (W&B), Postman, Tableau, Docker Desktop
- Other Skills: Deep Learning, Natural Language Processing (NLP), Large Language Models (LLMs), Retrieval-Augmented Generation (RAG), Fine-Tuning, Prompt Engineering, Model Quantization (ONNX), Computer Vision, Statistical Modeling

WORK EXPERIENCE
Lead Machine Learning Engineer | CogniTech AI, New York, NY
January 2023 – Present
- Designed and productionized a multi-agent RAG system utilizing LangChain, Pinecone vector database, and Hugging Face open-weights models, cutting customer query resolution latency by 55%.
- Fine-tuned transformer models for domain-specific text classification and sentiment analysis using PyTorch and LoRA quantization.
- Established end-to-end MLOps pipeline on AWS SageMaker and MLflow with automated model registry, drift monitoring, and CI/CD validation.

Data Scientist / ML Engineer | Nexus Analytics, Boston, MA
June 2021 – December 2022
- Built computer vision convolutional neural networks (CNNs) in TensorFlow and OpenCV for defect detection in manufacturing images with 96.8% accuracy.
- Processed 500GB+ tabular datasets using Pandas, NumPy, and Scikit-Learn pipelines.
- Built interactive inference microservices with FastAPI and Streamlit dashboards for business intelligence stakeholders.

SOFT SKILLS
Analytical Thinking, Creative Problem Solving, Research Aptitude, Stakeholder Communication, Presentation Skills, Adaptability, Mentorship.

EDUCATION
Master of Science in Artificial Intelligence | Carnegie Mellon University (2019 – 2021)
Bachelor of Technology in Information Technology | National Institute of Technology (2015 – 2019)
`,
  },
  {
    id: 'devops',
    title: 'Cloud & DevOps Engineer',
    role: 'Site Reliability / DevOps Engineer',
    level: 'Senior (5 yrs)',
    description: 'Kubernetes, Terraform, AWS, Azure, Ansible, Prometheus, Grafana, CI/CD, Go, Linux',
    content: `MARCUS CHEN
marcus.chen@clouddev.io | +1 (555) 456-7890 | Seattle, WA | github.com/marcuschen-cloud

SUMMARY
DevOps and Site Reliability Engineer with 5+ years of experience automating cloud infrastructure, orchestrating microservices clusters, and managing enterprise CI/CD release pipelines. Expert in Terraform, Kubernetes, Helm, AWS, Azure, Prometheus, and Grafana with a track record of achieving 99.99% uptime.

CORE COMPETENCIES
- Programming & Scripting: Go, Python, Bash / Shell Scripting, YAML, HCL, PowerShell
- Cloud Platforms: Amazon Web Services (AWS: VPC, EKS, IAM, CloudWatch, Route53, RDS), Microsoft Azure, Google Cloud Platform (GCP)
- Infrastructure as Code (IaC) & Configuration: Terraform, Ansible, CloudFormation, Packer, Helm Charts
- Containers & Orchestration: Docker, Kubernetes (K8s), Docker Compose, Podman, Nomad
- CI/CD & Automation: GitHub Actions, GitLab CI, Jenkins, ArgoCD, Flux
- Monitoring & Observability: Prometheus, Grafana, ELK Stack (Elasticsearch, Logstash, Kibana), Datadog, OpenTelemetry
- Databases & Storage: PostgreSQL, MySQL, Redis, Ceph, AWS S3
- Security & Other: Linux System Administration, Nginx, Traefik, SSL/TLS, Vault by HashiCorp, Zero Trust Architecture, Disaster Recovery

EXPERIENCE
Staff DevOps Engineer | CloudScale Networks, Seattle, WA
April 2022 – Present
- Architected and managed production multi-region Kubernetes (EKS) clusters supporting 250+ containerized microservices.
- Automated 100% of cloud infrastructure provisioning via modular Terraform blueprints and GitOps workflows via ArgoCD.
- Instituted real-time observability telemetry using Prometheus and Grafana alerts, reducing Mean Time to Detection (MTTD) by 70%.

Cloud Infrastructure Engineer | DataWave Systems, Portland, OR
August 2019 – March 2022
- Migrated legacy on-premise infrastructure to AWS cloud, reducing annual hosting expenditures by $180,000.
- Implemented robust Jenkins and GitHub Actions automated build and vulnerability scanning pipelines.

SOFT SKILLS
Incident Response Management, Collaboration, Troubleshooting & Root Cause Analysis, Documentation, Agile Project Planning.
`,
  },
  {
    id: 'fresher',
    title: 'CS Graduate / Junior Developer',
    role: 'Junior Software Engineer',
    level: 'Entry / Fresher',
    description: 'Java, Python, C++, React, SQL, Git, Data Structures, OOP, Problem Solving',
    content: `ROHAN PATEL
rohan.patel@univ.edu | +1 (555) 789-0123 | Chicago, IL | github.com/rohan-dev | linkedin.com/in/rohanpatel-cs

EDUCATION
Bachelor of Science in Computer Science (GPA: 3.85 / 4.00)
Illinois Institute of Technology, Chicago, IL | Expected Graduation: May 2026
Relevant Coursework: Data Structures & Algorithms, Object-Oriented Programming, Database Management Systems, Operating Systems, Web Development, Computer Networks, Software Engineering.

TECHNICAL SKILLS
- Programming Languages: Java, Python, C++, C, JavaScript, HTML, CSS, SQL
- Frameworks & Web: React.js, Node.js, Express.js, Bootstrap, Tailwind CSS, Flask
- Databases: MySQL, SQLite, MongoDB
- Tools & Platforms: Git, GitHub, VS Code, IntelliJ IDEA, Postman, Linux, Eclipse
- Key Concepts: Object-Oriented Design (OOP), Data Structures and Algorithms (DSA), REST APIs, Responsive Web Design, Unit Testing, Agile methodologies

ACADEMIC PROJECTS
AI-Powered Campus Event Tracker (Full-Stack Web App)
- Developed a responsive web app using React, Tailwind CSS, Node.js, and MySQL for campus students to discover and register for university events.
- Created RESTful API endpoints for user authentication, event filtering, and seat reservations.

Algorithm Visualizer Platform (Java & JavaFX)
- Built interactive visualizations for Sorting (Merge Sort, Quick Sort) and Graph Traversal (Dijkstra, BFS, DFS) algorithms.
- Solved 350+ LeetCode algorithmic problems focusing on dynamic programming and binary trees.

SOFT SKILLS
Fast Learner, Team Collaboration, Creative Problem Solving, Strong Communication, Time Management, Curiosity, Active Listening.
`,
  },
];
