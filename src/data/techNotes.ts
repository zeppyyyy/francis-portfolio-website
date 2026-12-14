// A neutral, factual line about what each technology is. Shown on the Stack page when a technology is selected, so
// the panel is never empty. These describe the technology only; they make no claim about how you used it. Your own
// line about your use goes in the `note` field of the skills file and is shown separately.
export const techNotes: Record<string, string> = {
  python: 'A general-purpose language, widely used for web back ends, automation, data work, and machine learning.',
  javascript: 'The language of the web: it runs in every browser and, with Node.js, on servers.',
  typescript: 'JavaScript with static types, which catches many mistakes before the code runs.',
  php: 'A server-side language that powers a large share of the web.',
  html: 'The markup that gives every web page its structure and meaning.',
  react: 'A JavaScript library for building user interfaces from reusable components.',
  vue: 'A progressive JavaScript framework for building user interfaces.',
  tailwind: 'A utility-first CSS framework: styles are composed directly in the markup.',
  bootstrap: 'A CSS framework with a ready-made grid and components.',
  flutter: 'A toolkit for building mobile, web, and desktop apps from a single Dart codebase.',
  laravel: 'A full-featured PHP web framework with routing, an ORM, queues, and authentication.',
  django: 'A batteries-included Python web framework.',
  tensorflow: 'An open-source machine learning platform for building and training models.',
  keras: 'A high-level deep learning API for defining and training neural networks.',
  pytorch: 'A deep learning framework known for its flexible, Python-first approach.',
  numpy: 'The core Python library for fast numerical arrays and maths.',
  cuda: "NVIDIA's platform for running general-purpose computation on GPUs.",
  claude: "Anthropic's family of large language models and the tools built around them.",
  aws: "Amazon's cloud platform: compute, storage, databases, networking, and managed services.",
  kubernetes: 'A system for deploying, scaling, and managing containerized applications.',
  docker: 'A tool for packaging software and its dependencies into portable containers.',
  postgresql: 'A powerful open-source relational database.',
  mysql: 'A widely used open-source relational database.',
  firebase: "Google's app platform: authentication, a realtime database, hosting, and more.",
  'apache cassandra': 'A distributed NoSQL database built for scale and high availability.',
  git: 'The distributed version control system used to track changes to code.',
  github: 'A platform for hosting Git repositories, reviewing code, and collaborating.',
  n8n: 'A workflow automation tool that connects apps and services with visual flows.',
};
export const noteFor = (name: string) => techNotes[name.trim().toLowerCase()];
