const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini client
let genAI;
let model;

function getModel() {
  if (!model) {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
      throw new Error('Gemini API key is not configured. Please add your API key to the .env file. Get one free at https://aistudio.google.com/app/apikey');
    }
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  }
  return model;
}

/**
 * Helper to extract JSON from AI response text
 */
function extractJSON(text) {
  // Try direct parse first
  try {
    return JSON.parse(text);
  } catch (e) {
    // Try to find JSON in markdown code blocks
    const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeBlockMatch) {
      try {
        return JSON.parse(codeBlockMatch[1].trim());
      } catch (e2) {}
    }
    // Try to find raw JSON object
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (e3) {}
    }
    throw new Error('Failed to parse AI response as JSON');
  }
}

/**
 * Fallback rule-based resume analysis (no AI required)
 */
function analyzeResumeBasic(resumeText) {
  const text = resumeText.toLowerCase();
  let score = 50; // Base score
  const missingKeywords = [];
  const suggestions = [];

  // Check for contact information
  if (text.includes('@') || text.includes('email')) score += 5;
  else suggestions.push('Add email address to your resume');

  if (/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/.test(text)) score += 5;
  else suggestions.push('Include phone number for easy contact');

  // Check for common sections
  if (text.includes('experience') || text.includes('employment')) score += 10;
  else suggestions.push('Add a clear "Work Experience" section');

  if (text.includes('education')) score += 8;
  else suggestions.push('Include your education background');

  if (text.includes('skills') || text.includes('technologies')) score += 8;
  else suggestions.push('Add a dedicated "Skills" section');

  // Technical keywords check
  const techKeywords = ['javascript', 'python', 'java', 'react', 'node', 'sql', 'aws', 'docker', 'git', 'api', 'agile', 'mongodb', 'typescript', 'angular', 'vue'];
  const foundTech = techKeywords.filter(kw => text.includes(kw));
  score += Math.min(15, foundTech.length * 2);

  if (foundTech.length < 5) {
    const missing = ['API Development', 'Cloud Services', 'Version Control', 'Agile Methodologies', 'Database Management'];
    missingKeywords.push(...missing.slice(0, 5 - foundTech.length));
  }

  // Check for quantifiable achievements
  if (/\d+%|\d+ years?|\d+ projects?/i.test(resumeText)) {
    score += 10;
  } else {
    suggestions.push('Quantify your achievements with numbers and metrics');
  }

  // Check length
  if (resumeText.length < 500) {
    score -= 10;
    suggestions.push('Resume appears too short - consider adding more detail');
  } else if (resumeText.length > 5000) {
    score -= 5;
    suggestions.push('Consider condensing resume to 1-2 pages');
  }

  // Add generic helpful suggestions
  if (suggestions.length < 5) {
    const generic = [
      'Use action verbs to describe your responsibilities',
      'Include relevant certifications or training',
      'Add links to GitHub, LinkedIn, or portfolio',
      'Tailor resume keywords to match job descriptions',
      'Use consistent formatting throughout the document'
    ];
    suggestions.push(...generic.slice(0, 5 - suggestions.length));
  }

  // Ensure reasonable score range
  score = Math.min(95, Math.max(40, score));

  return {
    atsScore: score,
    missingKeywords: missingKeywords.length > 0 ? missingKeywords : ['Industry-specific certifications', 'Soft skills keywords', 'Leadership experience', 'Cross-functional collaboration', 'Data-driven decision making'],
    suggestions: suggestions.slice(0, 8)
  };
}

/**
 * Analyze resume for ATS compatibility
 * @param {string} resumeText - The extracted resume text
 * @returns {Object} - Analysis results with score, keywords, and suggestions
 */
async function analyzeResumeWithAI(resumeText) {
  try {
    const gemini = getModel();

    const prompt = `You are an expert ATS system analyzer and career coach. Analyze this resume for ATS (Applicant Tracking System) compatibility.

Resume:
${resumeText.substring(0, 4000)}

Provide a detailed analysis in the following JSON format (return ONLY valid JSON, no markdown, no extra text):
{
  "atsScore": <number between 0-100>,
  "missingKeywords": [<array of 5-10 important technical keywords that are missing>],
  "suggestions": [<array of 5-10 specific improvement suggestions>]
}

Focus on:
1. Technical keywords and skills
2. Format and structure
3. Achievement quantification
4. Industry-standard terminology
5. Readability and clarity

Return ONLY the JSON object, nothing else.`;

    const result = await gemini.generateContent(prompt);
    const response = await result.response;
    const content = response.text().trim();

    const analysis = extractJSON(content);

    return {
      atsScore: Math.min(100, Math.max(0, analysis.atsScore || 0)),
      missingKeywords: Array.isArray(analysis.missingKeywords) ? analysis.missingKeywords : [],
      suggestions: Array.isArray(analysis.suggestions) ? analysis.suggestions : []
    };
  } catch (error) {
    console.error('Gemini API Error (Resume Analysis) - Using fallback analyzer:', error.message);
    
    // FALLBACK: Use rule-based analyzer if API fails
    return analyzeResumeBasic(resumeText);
  }
}

/**
 * Fallback interview questions bank (expanded)
 */
const questionBank = {
  Frontend: {
    Easy: [
      'What is the difference between var, let, and const in JavaScript?',
      'Explain the CSS Box Model.',
      'What is the Virtual DOM in React?',
      'How do you center a div in CSS?',
      'What are semantic HTML elements and why should you use them?',
      'What is the difference between inline, block, and inline-block elements?',
      'Explain what props and state are in React.',
      'What is the difference between == and === in JavaScript?',
      'What are CSS Flexbox and Grid? When would you use each?',
      'What is the DOM and how does JavaScript interact with it?',
      'Explain the difference between margin and padding.',
      'What are template literals in JavaScript?'
    ],
    Medium: [
      'Explain event bubbling and event capturing in JavaScript.',
      'What are React Hooks and why were they introduced?',
      'How do you optimize the performance of a React application?',
      'Explain the difference between synchronous and asynchronous JavaScript.',
      'What is the Context API in React and when should you use it vs Redux?',
      'Explain closures in JavaScript with a practical example.',
      'How does React reconciliation algorithm work?',
      'What are Web Workers and when would you use them?',
      'Explain the concept of memoization in React (useMemo, useCallback, React.memo).',
      'What is the difference between controlled and uncontrolled components?',
      'How do you handle error boundaries in React?',
      'Explain the concept of code splitting and lazy loading in React.'
    ],
    Hard: [
      'Design a scalable frontend architecture for a large e-commerce application.',
      'Implement a custom React hook for debouncing API calls.',
      'Explain how browser rendering works and how to optimize it.',
      'How would you implement server-side rendering in a React application?',
      'Design a micro-frontend architecture for a multi-team organization.',
      'How would you build a real-time collaborative editor like Google Docs?',
      'Explain how you would implement virtual scrolling for large datasets.',
      'Design a state management solution for a complex multi-page form wizard.',
      'How would you implement accessibility (a11y) in a large-scale React app?',
      'Explain how to build a custom build pipeline with Webpack from scratch.'
    ]
  },
  Backend: {
    Easy: [
      'What is the difference between SQL and NoSQL databases?',
      'Explain what RESTful APIs are.',
      'What is middleware in Express.js?',
      'What are HTTP status codes and give examples?',
      'What is the difference between GET, POST, PUT, and DELETE requests?',
      'Explain what JSON Web Tokens (JWT) are.',
      'What is CRUD and how does it relate to REST APIs?',
      'What are environment variables and why are they important?',
      'Explain the difference between authentication and authorization.',
      'What is a database schema?'
    ],
    Medium: [
      'How do you handle authentication and authorization in a Node.js application?',
      'Explain database indexing and when to use it.',
      'What are microservices and their advantages?',
      'How do you prevent SQL injection attacks?',
      'Explain the N+1 query problem and how to solve it.',
      'What is database sharding and when would you use it?',
      'How do you implement pagination in a REST API?',
      'Explain the CAP theorem and its implications.',
      'What are webhooks and how do they differ from polling?',
      'How do you handle file uploads securely in a Node.js application?',
      'Explain connection pooling in databases.',
      'What is the difference between horizontal and vertical scaling?'
    ],
    Hard: [
      'Design a scalable backend system for a real-time chat application.',
      'Explain how to implement distributed caching in a microservices architecture.',
      'How would you handle database transactions in a distributed system?',
      'Design a rate limiting system for an API gateway.',
      'How would you implement event sourcing and CQRS?',
      'Design a notification system that handles millions of users.',
      'Explain how you would build a search engine using Elasticsearch.',
      'How would you design a payment processing system?',
      'Design a multi-tenant SaaS backend architecture.',
      'How would you implement a job queue system for background processing?'
    ]
  },
  Fullstack: {
    Easy: [
      'What is the difference between frontend and backend development?',
      'Explain the MVC architecture pattern.',
      'What is CORS and why is it important?',
      'How does HTTP request/response cycle work?',
      'What is a REST API and how do frontend apps consume it?',
      'Explain the difference between server-side and client-side rendering.',
      'What is a proxy server and why is it used in development?',
      'What are cookies, sessions, and local storage?',
      'Explain what a single-page application (SPA) is.',
      'What is the role of package managers like npm?'
    ],
    Medium: [
      'How do you ensure secure communication between frontend and backend?',
      'Explain user session management in web applications.',
      'What strategies do you use for error handling across the full stack?',
      'How do you implement file upload functionality?',
      'Explain how you would implement real-time features using WebSockets.',
      'How do you handle form validation on both client and server side?',
      'What is OAuth 2.0 and how would you implement social login?',
      'Explain strategies for caching in a full-stack application.',
      'How do you manage environment-specific configurations?',
      'What are the security best practices for a full-stack web application?'
    ],
    Hard: [
      'Design a complete full-stack application architecture for an online learning platform.',
      'How would you implement real-time notifications across your stack?',
      'Explain how to set up CI/CD pipeline for a full-stack application.',
      'Design a scalable multi-tenant SaaS application.',
      'How would you architect a serverless full-stack application?',
      'Design a full-stack application with offline-first capabilities.',
      'How would you implement a GraphQL API and migrate from REST?',
      'Design a full-stack e-commerce platform with payment processing.',
      'Explain how to implement A/B testing across frontend and backend.',
      'How would you design a full-stack analytics dashboard?'
    ]
  },
  ML: {
    Easy: [
      'What is the difference between supervised and unsupervised learning?',
      'Explain what overfitting means in machine learning.',
      'What is the purpose of train-test split?',
      'Explain the difference between classification and regression.',
      'What is a confusion matrix?',
      'What are features and labels in machine learning?',
      'Explain what gradient descent is.',
      'What is the difference between a model parameter and a hyperparameter?',
      'What is cross-validation?',
      'Explain linear regression in simple terms.'
    ],
    Medium: [
      'How do you handle imbalanced datasets?',
      'Explain the bias-variance tradeoff.',
      'What is feature engineering and why is it important?',
      'Compare different evaluation metrics for classification models.',
      'Explain how decision trees and random forests work.',
      'What is regularization and why is it used?',
      'How do you handle missing data in machine learning?',
      'Explain the difference between bagging and boosting.',
      'What is transfer learning and when would you use it?',
      'How do you choose between different ML algorithms for a given problem?'
    ],
    Hard: [
      'Design an end-to-end machine learning pipeline for a recommendation system.',
      'How would you deploy a machine learning model in production?',
      'Explain techniques for model interpretability and explainability.',
      'How do you handle concept drift in production ML models?',
      'Design an ML system for fraud detection in real-time transactions.',
      'How would you build a natural language processing pipeline?',
      'Explain the architecture of transformers and attention mechanisms.',
      'Design a computer vision system for quality control in manufacturing.',
      'How would you implement MLOps practices in an organization?',
      'Explain how federated learning works and its use cases.'
    ]
  },
  DevOps: {
    Easy: [
      'What is Docker and why is it useful?',
      'Explain the difference between continuous integration and continuous deployment.',
      'What is version control and why is Git important?',
      'What are environment variables?',
      'What is the difference between a container and a virtual machine?',
      'Explain what a Dockerfile is.',
      'What is SSH and how is it used?',
      'What are the basic Linux commands every developer should know?',
      'What is a load balancer?',
      'Explain what DNS is and how it works.'
    ],
    Medium: [
      'How do you implement blue-green deployment?',
      'Explain containerization vs virtualization.',
      'What is Infrastructure as Code?',
      'How do you monitor application health in production?',
      'Explain how Docker Compose works and when to use it.',
      'What are the different types of testing in a CI/CD pipeline?',
      'How do you manage secrets in a DevOps environment?',
      'Explain the concept of immutable infrastructure.',
      'What is service mesh and when would you use it?',
      'How do you implement logging and monitoring in a microservices setup?'
    ],
    Hard: [
      'Design a complete CI/CD pipeline for a microservices architecture.',
      'How would you implement zero-downtime deployments?',
      'Explain how to set up a Kubernetes cluster with auto-scaling.',
      'Design a disaster recovery strategy for a cloud-native application.',
      'How would you implement GitOps in an organization?',
      'Design a multi-region deployment strategy for high availability.',
      'How would you manage infrastructure for 100+ microservices?',
      'Explain how to implement chaos engineering practices.',
      'Design a security-first DevOps (DevSecOps) pipeline.',
      'How would you migrate a monolithic application to Kubernetes?'
    ]
  },
  Mobile: {
    Easy: [
      'What is the difference between native and hybrid mobile apps?',
      'Explain the mobile app lifecycle.',
      'What are the key considerations for mobile UI/UX?',
      'How do you handle different screen sizes in mobile development?',
      'What is React Native and how does it differ from React?',
      'Explain what an API call is in mobile development.',
      'What is the difference between AsyncStorage and SecureStore?',
      'What are gestures in mobile development?',
      'Explain the concept of responsive design for mobile.',
      'What is deep linking in mobile apps?'
    ],
    Medium: [
      'How do you implement offline functionality in a mobile app?',
      'Explain push notification implementation.',
      'What are best practices for mobile app security?',
      'How do you optimize mobile app performance?',
      'Explain how navigation works in React Native.',
      'How do you handle images and media efficiently in mobile apps?',
      'What is the bridge in React Native and how does it work?',
      'How do you implement biometric authentication in a mobile app?',
      'Explain how to test mobile applications effectively.',
      'What are the strategies for managing app updates?'
    ],
    Hard: [
      'Design the architecture for a cross-platform mobile application.',
      'How would you implement real-time synchronization in a mobile app?',
      'Explain strategies for managing state in large mobile applications.',
      'Design a mobile app with offline-first architecture.',
      'How would you optimize battery usage in a location-tracking app?',
      'Design a mobile payment system with PCI compliance.',
      'How would you implement end-to-end encryption in a messaging app?',
      'Design a mobile app architecture that supports millions of concurrent users.',
      'How would you implement a custom rendering engine for a mobile app?',
      'Explain how to build a mobile app with AR capabilities.'
    ]
  }
};

/**
 * Resume-based interview questions organized by technology/project type
 */
const resumeQuestionBank = {
  // Web technologies
  react: [
    'I see you have experience with React. Can you explain how you managed state in your React projects?',
    'What challenges did you face while building React components and how did you solve them?',
    'How did you handle routing and navigation in your React applications?',
    'Can you explain your approach to component hierarchy and reusability in your React projects?',
    'How did you handle API integration and data fetching in your React applications?',
    'What testing strategies did you use for your React components?',
    'How did you manage side effects in your React applications?',
    'Can you walk me through how you optimized performance in your React projects?'
  ],
  node: [
    'You mention Node.js experience. How did you structure your Node.js backend projects?',
    'What security measures did you implement in your Node.js applications?',
    'Can you explain how you handled error handling and logging in your Node.js projects?',
    'How did you manage database connections and queries in your Node.js applications?',
    'What was your approach to API design in your Node.js projects?',
    'How did you implement authentication in your Node.js backends?'
  ],
  express: [
    'How did you organize your Express.js routes and middleware?',
    'Can you explain how you handled validation and error responses in your Express APIs?',
    'What middleware patterns did you use in your Express.js projects?',
    'How did you implement file uploads in your Express applications?'
  ],
  angular: [
    'Can you explain how you used dependency injection in your Angular projects?',
    'How did you manage state and services in your Angular applications?',
    'What was your approach to lazy loading modules in Angular?',
    'How did you handle forms (reactive vs template-driven) in your Angular projects?'
  ],
  vue: [
    'How did you manage state using Vuex/Pinia in your Vue.js projects?',
    'Can you explain the component communication patterns you used in Vue?',
    'How did you implement routing in your Vue.js applications?',
    'What was your experience with Vue.js composition API vs options API?'
  ],
  nextjs: [
    'How did you leverage server-side rendering in your Next.js projects?',
    'Can you explain your approach to API routes in Next.js?',
    'How did you handle static generation vs server-side rendering decisions?',
    'What deployment strategies did you use for your Next.js applications?'
  ],
  typescript: [
    'How did TypeScript improve code quality in your projects?',
    'Can you give an example of how you used TypeScript generics?',
    'How did you handle type definitions for third-party libraries?',
    'What TypeScript patterns or utility types did you find most useful?'
  ],
  // Databases
  mongodb: [
    'How did you design your MongoDB schemas for your projects?',
    'Can you explain your approach to MongoDB aggregation pipelines?',
    'How did you handle data relationships in MongoDB (embedding vs referencing)?',
    'What indexing strategies did you use in MongoDB?'
  ],
  sql: [
    'How did you optimize your SQL queries for performance?',
    'Can you explain how you designed the database schema for your projects?',
    'What was your approach to database migrations?',
    'How did you handle complex joins and relationships?'
  ],
  postgresql: [
    'How did you leverage PostgreSQL-specific features in your projects?',
    'Can you explain your approach to database design and normalization?',
    'How did you handle data integrity and constraints in PostgreSQL?'
  ],
  mysql: [
    'What was your database design approach in your MySQL projects?',
    'How did you optimize query performance in MySQL?',
    'Can you explain how you handled transactions in your MySQL databases?'
  ],
  firebase: [
    'How did you structure your data in Firebase Realtime Database/Firestore?',
    'Can you explain your approach to Firebase security rules?',
    'How did you handle real-time data syncing with Firebase?',
    'What Firebase services did you use beyond the database?'
  ],
  // Cloud & DevOps
  aws: [
    'Which AWS services did you use in your projects and why?',
    'How did you handle deployment and scaling on AWS?',
    'Can you explain your experience with AWS Lambda or other serverless services?',
    'How did you manage AWS costs in your projects?'
  ],
  docker: [
    'How did you containerize your applications using Docker?',
    'Can you explain your Docker Compose setup for local development?',
    'How did you optimize Docker image sizes?',
    'What was your approach to multi-stage Docker builds?'
  ],
  kubernetes: [
    'How did you deploy applications to Kubernetes?',
    'Can you explain your Kubernetes resource management approach?',
    'How did you handle scaling and load balancing in Kubernetes?'
  ],
  // Languages
  python: [
    'How did you use Python in your projects?',
    'Can you explain your experience with Python frameworks (Django/Flask/FastAPI)?',
    'How did you handle data processing or scripting tasks with Python?',
    'What Python libraries were most important in your projects?'
  ],
  java: [
    'Can you explain the architecture of your Java projects?',
    'How did you use Spring Boot in your applications?',
    'What design patterns did you implement in your Java projects?',
    'How did you handle concurrency in your Java applications?'
  ],
  javascript: [
    'Can you explain how you used modern JavaScript (ES6+) features in your projects?',
    'How did you handle asynchronous operations in your JavaScript code?',
    'What was your testing strategy for JavaScript applications?',
    'How did you manage dependencies and bundling in your projects?'
  ],
  // Mobile
  'react native': [
    'Can you explain how you approached cross-platform development with React Native?',
    'How did you handle platform-specific code in React Native?',
    'What navigation library did you use and why?',
    'How did you optimize performance in your React Native apps?'
  ],
  flutter: [
    'How did you manage state in your Flutter applications?',
    'Can you explain your widget architecture in Flutter?',
    'How did you handle platform-specific features in Flutter?',
    'What was your testing strategy for Flutter apps?'
  ],
  // ML/AI
  'machine learning': [
    'Can you walk me through an ML project you worked on from data collection to deployment?',
    'How did you choose the right algorithm for your ML projects?',
    'What feature engineering techniques did you use?',
    'How did you evaluate and validate your ML models?'
  ],
  tensorflow: [
    'How did you use TensorFlow in your machine learning projects?',
    'Can you explain a neural network architecture you designed?',
    'How did you handle model training and optimization in TensorFlow?'
  ],
  pytorch: [
    'What was your experience with PyTorch for deep learning?',
    'How did you handle data loading and preprocessing in PyTorch?',
    'Can you explain a custom model you built in PyTorch?'
  ],
  // Tools & practices
  git: [
    'What Git branching strategy did you follow in your projects?',
    'How did you handle merge conflicts in a team environment?',
    'Can you explain your Git workflow for feature development?'
  ],
  'ci/cd': [
    'How did you set up CI/CD pipelines for your projects?',
    'What automated tests did you include in your CI/CD workflow?',
    'Can you explain your deployment automation approach?'
  ],
  agile: [
    'How did you apply Agile methodologies in your team projects?',
    'Can you explain your sprint planning and estimation process?',
    'How did you handle changing requirements in an Agile environment?'
  ],
  // Project types
  ecommerce: [
    'Can you walk me through the architecture of your e-commerce project?',
    'How did you handle payment processing in your e-commerce application?',
    'What was your approach to shopping cart management?',
    'How did you implement product search and filtering?',
    'How did you handle inventory management?'
  ],
  chat: [
    'How did you implement real-time messaging in your chat application?',
    'What protocol did you use for real-time communication (WebSocket, Socket.io)?',
    'How did you handle message delivery status and read receipts?',
    'How did you store and retrieve chat history efficiently?'
  ],
  authentication: [
    'Can you explain your authentication system architecture?',
    'How did you implement password hashing and token management?',
    'What security measures did you add to prevent common attacks?',
    'How did you handle password reset and email verification?'
  ],
  dashboard: [
    'How did you handle data visualization in your dashboard project?',
    'Can you explain your approach to real-time data updates on the dashboard?',
    'How did you optimize the dashboard for handling large datasets?',
    'What charting libraries did you use and why?'
  ],
  api: [
    'Can you explain the API architecture of your project?',
    'How did you handle API versioning?',
    'What was your approach to API documentation?',
    'How did you implement rate limiting and security in your APIs?'
  ],
  portfolio: [
    'What technologies did you choose for your portfolio and why?',
    'How did you optimize your portfolio website for performance?',
    'Can you explain any interactive features you built?'
  ],
  blog: [
    'How did you implement the content management system for your blog?',
    'What was your approach to SEO optimization?',
    'How did you handle user comments and moderation?'
  ],
  social: [
    'How did you implement the social features (likes, follows, feeds) in your project?',
    'Can you explain how you designed the database for social interactions?',
    'How did you handle the news feed algorithm?',
    'What was your approach to handling user-generated content?'
  ],
  weather: [
    'How did you integrate external APIs in your weather application?',
    'Can you explain your approach to handling API rate limits?',
    'How did you cache API responses for better performance?'
  ],
  todo: [
    'How did you implement state management in your todo application?',
    'What was your approach to data persistence?',
    'How did you handle user experience for task management?'
  ],
  game: [
    'Can you explain the game loop architecture you used?',
    'How did you handle collision detection or game physics?',
    'What optimization techniques did you use for rendering?'
  ]
};

/**
 * Extract technologies and project types from resume text
 */
function extractResumeContext(resumeText) {
  const text = resumeText.toLowerCase();
  const foundTech = [];
  const foundProjects = [];

  // Check for technologies
  const techPatterns = {
    react: /\breact(?:\.js|js)?\b/,
    node: /\bnode(?:\.js|js)?\b/,
    express: /\bexpress(?:\.js|js)?\b/,
    angular: /\bangular\b/,
    vue: /\bvue(?:\.js|js)?\b/,
    nextjs: /\bnext(?:\.js|js)\b/,
    typescript: /\btypescript\b|\bts\b/,
    mongodb: /\bmongo(?:db)?\b/,
    sql: /\bsql\b|\bmysql\b|\bpostgres/,
    postgresql: /\bpostgres(?:ql)?\b/,
    mysql: /\bmysql\b/,
    firebase: /\bfirebase\b/,
    aws: /\baws\b|\bamazon web services\b/,
    docker: /\bdocker\b/,
    kubernetes: /\bkubernetes\b|\bk8s\b/,
    python: /\bpython\b/,
    java: /\bjava\b(?!script)/,
    javascript: /\bjavascript\b|\bjs\b/,
    'react native': /\breact native\b/,
    flutter: /\bflutter\b/,
    'machine learning': /\bmachine learning\b|\bml\b|\bdeep learning\b|\bai\b/,
    tensorflow: /\btensorflow\b/,
    pytorch: /\bpytorch\b/,
    git: /\bgit\b/,
    'ci/cd': /\bci\/cd\b|\bjenkins\b|\bgithub actions\b/,
    agile: /\bagile\b|\bscrum\b/
  };

  for (const [tech, pattern] of Object.entries(techPatterns)) {
    if (pattern.test(text)) foundTech.push(tech);
  }

  // Check for project types
  const projectPatterns = {
    ecommerce: /\be-?commerce\b|\bonline (?:store|shop)\b|\bshopping/,
    chat: /\bchat\b|\bmessaging\b|\breal-?time\b/,
    authentication: /\bauthentication\b|\blogin\b|\bsign[- ]?up\b|\bauth\b/,
    dashboard: /\bdashboard\b|\badmin panel\b|\banalytics\b/,
    api: /\brest(?:ful)? api\b|\bapi development\b|\bgraphql\b/,
    portfolio: /\bportfolio\b/,
    blog: /\bblog\b|\bcms\b|\bcontent management\b/,
    social: /\bsocial\b|\bfeed\b|\bfollower/,
    weather: /\bweather\b/,
    todo: /\btodo\b|\btask (?:manager|management)\b/,
    game: /\bgame\b|\bgaming\b/
  };

  for (const [project, pattern] of Object.entries(projectPatterns)) {
    if (pattern.test(text)) foundProjects.push(project);
  }

  return { technologies: foundTech, projects: foundProjects };
}

/**
 * Generate resume-based interview questions
 */
function generateResumeBasedQuestions(resumeText, role, difficulty, count = 1) {
  const { technologies, projects } = extractResumeContext(resumeText);
  const questions = [];

  // Collect all relevant questions from resume
  for (const tech of technologies) {
    if (resumeQuestionBank[tech]) {
      questions.push(...resumeQuestionBank[tech]);
    }
  }
  for (const project of projects) {
    if (resumeQuestionBank[project]) {
      questions.push(...resumeQuestionBank[project]);
    }
  }

  // If we found resume-specific questions, pick random ones
  if (questions.length > 0) {
    // Shuffle and pick
    const shuffled = questions.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  // Fallback to generic role-based questions
  const roleQuestions = questionBank[role]?.[difficulty] || questionBank.Frontend.Medium;
  const shuffled = roleQuestions.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

/**
 * Generate interview question based on role and difficulty
 * @param {string} role - The job role (Frontend, Backend, etc.)
 * @param {string} difficulty - Difficulty level (Easy, Medium, Hard)
 * @returns {string} - Generated interview question
 */
async function generateInterviewQuestion(role, difficulty) {
  try {
    const gemini = getModel();

    const prompt = `You are an expert technical interviewer with years of experience. Generate one ${difficulty.toLowerCase()} level technical interview question for a ${role} developer role.

Requirements:
- The question should be practical and commonly asked in real interviews
- It should test core concepts and problem-solving skills
- For ${difficulty} level, adjust complexity accordingly
- Return ONLY the question text, no additional text, numbering, or formatting`;

    const result = await gemini.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error('Gemini API Error (Question Generation) - Using fallback questions:', error.message);
    
    // FALLBACK: Use question bank
    const questions = questionBank[role]?.[difficulty] || questionBank.Frontend.Easy;
    const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
    return randomQuestion;
  }
}

/**
 * Fallback answer evaluation (rule-based)
 */
function evaluateAnswerBasic(role, difficulty, question, answer) {
  const answerText = answer.trim();
  const answerLength = answerText.length;
  const answerLower = answerText.toLowerCase();
  const questionLower = question.toLowerCase();
  let score = 0;
  const strengths = [];
  const improvements = [];

  // ===== 1. NONSENSE / GIBBERISH DETECTION =====
  const words = answerText.split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;

  // Check for repeated characters (e.g., "aaaaaa", "asdfasdf")
  const repeatedCharPattern = /(.)\1{4,}/;
  const hasRepeatedChars = repeatedCharPattern.test(answerText);

  // Check for keyboard mashing patterns
  const keyboardPatterns = /asdf|qwer|zxcv|jkl;|uiop|hjkl|wasd|aaaa|bbbb|xxxx|yyyy|zzzz/i;
  const hasKeyboardMashing = keyboardPatterns.test(answerText);

  // Check if most words are real (contain vowels — English words usually do)
  const realWords = words.filter(w => /[aeiou]/i.test(w) && w.length > 1);
  const realWordRatio = wordCount > 0 ? realWords.length / wordCount : 0;

  // Check for dictionary-like words (common English words)
  const commonWords = ['the', 'is', 'are', 'was', 'were', 'it', 'this', 'that', 'and', 'or', 'but', 'for', 'with', 'not', 'can', 'will', 'have', 'has', 'do', 'does', 'would', 'should', 'could', 'use', 'used', 'using', 'when', 'where', 'how', 'what', 'which', 'we', 'they', 'you', 'i', 'a', 'an', 'to', 'in', 'on', 'of', 'by', 'at', 'from'];
  const commonWordCount = words.filter(w => commonWords.includes(w.toLowerCase())).length;
  const commonWordRatio = wordCount > 0 ? commonWordCount / wordCount : 0;

  // Check for repeated words/phrases
  const uniqueWords = new Set(words.map(w => w.toLowerCase()));
  const uniqueRatio = wordCount > 0 ? uniqueWords.size / wordCount : 0;

  const isNonsense = hasRepeatedChars || hasKeyboardMashing || 
    (wordCount > 3 && realWordRatio < 0.4) || 
    (wordCount > 5 && uniqueRatio < 0.3) ||
    (wordCount > 5 && commonWordRatio < 0.1);

  if (isNonsense) {
    return {
      score: 2,
      feedback: `Your answer appears to contain random or nonsensical text rather than a genuine attempt to answer the question. The question asked about "${question.substring(0, 80)}..." but your response did not contain any meaningful content. Please take time to read the question carefully and provide a thoughtful response with relevant technical concepts.`,
      strengths: [],
      improvements: [
        'Provide a genuine, thoughtful answer to the question',
        'Include relevant technical concepts and terminology',
        'Structure your response clearly with specific details'
      ]
    };
  }

  // ===== 2. RELEVANCE CHECK — Does the answer relate to the question? =====
  // Extract key concepts from question
  const questionWords = questionLower.split(/\s+/).filter(w => w.length > 3 && !commonWords.includes(w));
  const questionKeywords = [...new Set(questionWords)];
  
  // Build a topic map from the question
  const topicPatterns = {
    react: /react|component|jsx|hook|state|props|virtual dom|useeffect|usestate|redux/i,
    node: /node|express|middleware|server|backend|api|route|endpoint/i,
    database: /database|sql|nosql|mongo|query|schema|index|table|collection/i,
    css: /css|style|flexbox|grid|layout|responsive|animation|selector|box model/i,
    javascript: /javascript|js|variable|function|closure|promise|async|await|scope|prototype|event/i,
    html: /html|dom|element|semantic|tag|attribute/i,
    security: /security|auth|token|jwt|encrypt|hash|xss|csrf|injection|cors/i,
    testing: /test|unit|integration|mock|assertion|coverage|tdd|jest/i,
    devops: /docker|container|kubernetes|ci\/cd|deploy|pipeline|cloud/i,
    ml: /machine learning|model|training|neural|dataset|feature|regression|classification|overfitting/i,
    mobile: /mobile|app|native|react native|flutter|ios|android|gesture/i,
    architecture: /architecture|design pattern|microservice|monolith|scalab|system design/i,
    performance: /performance|optimize|cache|lazy|bundle|render|memory/i,
    git: /git|branch|merge|commit|version control|pull request/i,
    typescript: /typescript|type|interface|generic|enum/i
  };

  // Find what topics the question is about
  const questionTopics = [];
  for (const [topic, pattern] of Object.entries(topicPatterns)) {
    if (pattern.test(questionLower)) questionTopics.push(topic);
  }

  // Check how many question keywords appear in the answer
  const matchedKeywords = questionKeywords.filter(kw => answerLower.includes(kw));
  const keywordOverlap = questionKeywords.length > 0 ? matchedKeywords.length / questionKeywords.length : 0;

  // Check if answer matches question topics
  let topicMatch = 0;
  for (const [topic, pattern] of Object.entries(topicPatterns)) {
    if (questionTopics.includes(topic) && pattern.test(answerLower)) topicMatch++;
  }
  const topicRelevance = questionTopics.length > 0 ? topicMatch / questionTopics.length : 0;

  // Overall relevance score (0-1)
  const relevance = Math.min(1, (keywordOverlap * 0.5) + (topicRelevance * 0.5));

  if (relevance < 0.1 && wordCount > 5) {
    return {
      score: 8,
      feedback: `Your answer does not appear to address the question. The question asked about "${question.substring(0, 100)}..." but your response discussed unrelated topics. In a real interview, it's important to directly address what's being asked. If you're unsure, it's better to acknowledge that and share what you do know about the topic.`,
      strengths: ['Attempted to provide an answer'],
      improvements: [
        'Read the question carefully and identify the key topic',
        'Directly address the specific concepts mentioned in the question',
        'If unsure, share related knowledge rather than unrelated content',
        'Use terminology relevant to the topic being asked about'
      ]
    };
  }

  // ===== 3. SCORING BASED ON MULTIPLE FACTORS =====

  // Base score from relevance (0-30 points)
  score += Math.round(relevance * 30);

  // Length & depth (0-20 points)
  if (wordCount < 10) {
    score += 2;
    improvements.push('Provide a more detailed and thorough explanation');
  } else if (wordCount < 30) {
    score += 8;
    improvements.push('Expand your answer with more depth and examples');
  } else if (wordCount < 80) {
    score += 14;
    strengths.push('Reasonable level of detail in the response');
  } else if (wordCount < 200) {
    score += 18;
    strengths.push('Comprehensive and detailed response');
  } else {
    score += 20;
    strengths.push('Very thorough and in-depth explanation');
  }

  // Technical terminology (0-20 points)
  const allTechTerms = answerText.match(/\b(function|class|method|api|data|system|code|implement|design|optimize|performance|security|scale|architecture|component|render|deploy|database|query|server|client|protocol|algorithm|framework|library|module|interface|abstract|inheritance|polymorphism|encapsulation|middleware|endpoint|request|response|async|sync|promise|callback|event|listener|state|props|hook|DOM|virtual|cache|index|schema|model|controller|service|repository|pattern|singleton|factory|observer|MVC|REST|GraphQL|JWT|OAuth|CORS|HTTP|HTTPS|TCP|WebSocket|Docker|Kubernetes|CI|CD|pipeline|container|microservice|monolith|SQL|NoSQL|MongoDB|PostgreSQL|Redis|AWS|Azure|GCP|Lambda|S3|EC2|node|express|react|angular|vue|next|python|java|typescript)\b/gi);
  const uniqueTechTerms = allTechTerms ? [...new Set(allTechTerms.map(t => t.toLowerCase()))].length : 0;

  if (uniqueTechTerms === 0) {
    improvements.push('Include relevant technical terms and concepts');
  } else if (uniqueTechTerms <= 2) {
    score += 6;
    improvements.push('Use more specific technical terminology');
  } else if (uniqueTechTerms <= 5) {
    score += 12;
    strengths.push('Good use of technical terminology');
  } else {
    score += 20;
    strengths.push('Excellent use of diverse technical vocabulary');
  }

  // Structure & clarity (0-15 points)
  const hasBullets = /[-•]\s/.test(answerText);
  const hasNumbering = /\d+[\.\)]\s/.test(answerText);
  const hasParagraphs = (answerText.match(/\n\s*\n/) || []).length > 0;
  const hasNewlines = answerText.includes('\n');
  const hasSentences = (answerText.match(/[.!?]\s/g) || []).length;

  if (hasBullets || hasNumbering) {
    score += 15;
    strengths.push('Well-organized response with clear structure');
  } else if (hasParagraphs || (hasNewlines && hasSentences > 2)) {
    score += 10;
    strengths.push('Good structure with multiple points');
  } else if (hasSentences >= 2) {
    score += 6;
  } else {
    score += 2;
    improvements.push('Structure your answer with clear points or paragraphs');
  }

  // Examples & specificity (0-15 points)
  const hasExamples = /for example|e\.g\.|such as|like when|instance|consider|imagine|scenario|use case/i.test(answerText);
  const hasCodeMention = /code|syntax|```|function\(|=>|const |let |var |import |class |def |public /i.test(answerText);
  const hasSpecifics = /specifically|particular|exact|precisely|in detail/i.test(answerText);

  if (hasExamples && hasCodeMention) {
    score += 15;
    strengths.push('Includes practical examples and code references');
  } else if (hasExamples || hasCodeMention) {
    score += 10;
    strengths.push('Provides concrete examples');
  } else if (hasSpecifics) {
    score += 6;
  } else {
    improvements.push('Include specific examples or real-world use cases');
  }

  // Difficulty adjustment
  if (difficulty === 'Hard') {
    score = Math.round(score * 0.85); // harder grading
    if (score >= 60 && uniqueTechTerms < 4) {
      improvements.push('For hard-level questions, demonstrate deeper architectural understanding');
    }
  } else if (difficulty === 'Easy') {
    score = Math.min(95, Math.round(score * 1.1)); // slightly more lenient
  }

  // Clamp score
  score = Math.min(95, Math.max(0, score));

  // ===== 4. GENERATE UNIQUE FEEDBACK BASED ON ACTUAL PERFORMANCE =====
  
  // Extract the question topic for personalized feedback
  const questionShort = question.length > 60 ? question.substring(0, 60) + '...' : question;
  
  let feedbackParts = [];

  // Opening — score-dependent
  if (score >= 80) {
    const openers = [
      `Excellent answer on "${questionShort}". You demonstrated strong understanding of the core concepts.`,
      `Great response! Your explanation of this topic shows solid ${role} knowledge.`,
      `Very well done. You addressed the key aspects of this ${difficulty.toLowerCase()}-level question effectively.`
    ];
    feedbackParts.push(openers[Math.floor(Math.random() * openers.length)]);
  } else if (score >= 60) {
    const openers = [
      `Good attempt at answering "${questionShort}". You covered several important points.`,
      `Decent response. You showed understanding of the basics, but there's room to go deeper.`,
      `You've addressed the question with reasonable understanding for a ${role} ${difficulty.toLowerCase()}-level question.`
    ];
    feedbackParts.push(openers[Math.floor(Math.random() * openers.length)]);
  } else if (score >= 35) {
    const openers = [
      `Your answer on "${questionShort}" shows some understanding but misses several key concepts.`,
      `You've made an attempt, but the response needs more depth and relevant technical detail.`,
      `For this ${difficulty.toLowerCase()}-level ${role} question, your answer lacks the specificity expected.`
    ];
    feedbackParts.push(openers[Math.floor(Math.random() * openers.length)]);
  } else {
    const openers = [
      `Your response to "${questionShort}" does not adequately address what was asked.`,
      `This answer needs significant improvement. The question required specific ${role}-related knowledge that wasn't demonstrated.`,
      `The response falls short of expectations for a ${difficulty.toLowerCase()}-level ${role} interview question.`
    ];
    feedbackParts.push(openers[Math.floor(Math.random() * openers.length)]);
  }

  // Middle — specific feedback based on what was found
  if (relevance < 0.3) {
    feedbackParts.push(`Your answer seems to drift from the core topic. Focus on directly addressing the specific concepts mentioned in the question.`);
  }
  if (uniqueTechTerms < 3 && score < 70) {
    feedbackParts.push(`Try to incorporate more technical terminology relevant to ${role} development. This shows interviewers you speak the language of the field.`);
  }
  if (wordCount < 30 && score < 80) {
    feedbackParts.push(`Your answer is quite brief. In an interview, aim to give thorough explanations that demonstrate depth of understanding.`);
  }
  if (!hasExamples && score >= 40) {
    feedbackParts.push(`Consider adding concrete examples or real-world scenarios to strengthen your answer.`);
  }
  if (strengths.length > 0 && score >= 50) {
    feedbackParts.push(`On the positive side, ${strengths[0].toLowerCase()}.`);
  }

  // Closing — actionable advice
  if (improvements.length > 0) {
    feedbackParts.push(`To improve: ${improvements.slice(0, 2).join(', and ').toLowerCase()}.`);
  }

  const feedback = feedbackParts.join(' ');

  // Ensure we have at least some strengths/improvements
  if (strengths.length === 0 && score > 15) {
    strengths.push('Made an attempt to answer the question');
  }
  if (improvements.length === 0) {
    improvements.push('Add more specific technical details', 'Include practical examples');
  }

  return { score, feedback, strengths: strengths.slice(0, 4), improvements: improvements.slice(0, 4) };
}

/**
 * Evaluate candidate's answer to interview question
 * @param {string} role - The job role
 * @param {string} difficulty - Difficulty level
 * @param {string} question - The interview question
 * @param {string} answer - Candidate's answer
 * @returns {Object} - Evaluation with score, feedback, strengths, and improvements
 */
async function evaluateAnswer(role, difficulty, question, answer) {
  try {
    const gemini = getModel();

    const prompt = `You are an expert technical interviewer providing constructive feedback. Evaluate this interview answer for a ${role} developer position (${difficulty} level).

Question:
${question}

Candidate's Answer:
${answer}

Provide a detailed evaluation in the following JSON format (return ONLY valid JSON, no markdown, no extra text):
{
  "score": <number between 0-100>,
  "feedback": "<2-3 paragraph constructive feedback>",
  "strengths": [<array of 2-4 specific strengths in the answer>],
  "improvements": [<array of 2-4 specific areas for improvement>]
}

Evaluate based on:
1. Technical accuracy
2. Clarity of explanation
3. Completeness
4. Practical understanding
5. Communication skills

Be constructive and specific. Return ONLY the JSON object, nothing else.`;

    const result = await gemini.generateContent(prompt);
    const response = await result.response;
    const content = response.text().trim();

    const evaluation = extractJSON(content);

    return {
      score: Math.min(100, Math.max(0, evaluation.score || 0)),
      feedback: evaluation.feedback || 'No feedback available',
      strengths: Array.isArray(evaluation.strengths) ? evaluation.strengths : [],
      improvements: Array.isArray(evaluation.improvements) ? evaluation.improvements : []
    };
  } catch (error) {
    console.error('Gemini API Error (Answer Evaluation) - Using fallback evaluator:', error.message);
    
    // FALLBACK: Use rule-based evaluator
    return evaluateAnswerBasic(role, difficulty, question, answer);
  }
}

/**
 * Generate interview question based on user's resume
 * Tries Gemini API first, falls back to resume-based question bank
 */
async function generateResumeBasedInterviewQuestion(resumeText, role, difficulty) {
  try {
    const gemini = getModel();

    const prompt = `You are an expert technical interviewer. Based on the candidate's resume below, generate ONE personalized ${difficulty.toLowerCase()} level interview question for a ${role} developer position.

RESUME:
${resumeText.substring(0, 3000)}

Requirements:
- The question MUST directly reference a specific project, technology, or experience mentioned in the resume
- Ask about their hands-on experience, challenges faced, or design decisions
- For ${difficulty} level, adjust depth accordingly:
  - Easy: Ask about what they did and basic concepts
  - Medium: Ask about design decisions, tradeoffs, or challenges
  - Hard: Ask about architecture, scalability, or deep technical details
- Make the question conversational and specific (e.g., "I see you built X using Y. Can you explain...")
- Return ONLY the question text, no additional formatting`;

    const result = await gemini.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error('Gemini API Error (Resume Question) - Using fallback:', error.message);
    
    // FALLBACK: Use resume-based question bank
    const questions = generateResumeBasedQuestions(resumeText, role, difficulty, 1);
    return questions[0] || questionBank[role]?.[difficulty]?.[0] || 'Tell me about a challenging project you worked on and how you overcame the obstacles.';
  }
}

module.exports = {
  analyzeResumeWithAI,
  generateInterviewQuestion,
  generateResumeBasedInterviewQuestion,
  evaluateAnswer
};
