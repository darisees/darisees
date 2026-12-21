// Profile data shown on the generated cards. Edit here, not in the card code.

export const profile = {
  user: 'darisees',
  name: 'Haidar Yahya',
  bio: 'I break boundaries, not bonds.',
  role: 'Computer Engineering Student · Cloud Solutions Architect Intern @ AWS',
  listenbrainzUser: 'darisee',
  city: { name: 'Malang', country: 'ID', lat: -7.98, lon: 112.63, tz: 'Asia/Jakarta', tzLabel: 'WIB' },
};

// Link buttons under the banner. A button without `href` is drawn dimmed.
export const socials = [
  { icon: 'email', label: 'Email', href: 'mailto:dar.haidaryahya@gmail.com' },
  { icon: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/haidaryahyaa/' },
  { icon: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/darisee_/' },
  { icon: 'portfolio', label: 'Portfolio', note: 'soon' },
];

// Tech stack, drawn as subnets on one network. `learning: true` marks tools still being learned.
export const stack = [
  { name: 'Cloud & Infrastructure', cidr: '10.0.1.0/24', items: ['AWS', 'Linux', 'Docker', { name: 'Kubernetes', learning: true }, 'Nginx', 'Ansible'] },
  { name: 'Networking', cidr: '10.0.2.0/24', items: ['MikroTik', 'Cisco'] },
  { name: 'Observability', cidr: '10.0.3.0/24', items: ['Prometheus', 'Grafana'] },
  { name: 'Backend & Data', cidr: '10.0.4.0/24', items: ['Node.js', 'PostgreSQL', 'Python', 'C++'] },
  { name: 'Frontend', cidr: '10.0.5.0/24', items: ['TypeScript', 'React', 'Next.js'] },
  { name: 'Automation', cidr: '10.0.6.0/24', items: ['n8n', 'Bash', 'Git'] },
  { name: 'Design', cidr: '10.0.7.0/24', items: ['Figma'] },
];

// Two rows of subnets, with relative box widths.
export const stackRows = [
  { groups: [0, 1, 2], weights: [2, 1, 1] },
  { groups: [3, 4, 5, 6], weights: [1.3, 1.1, 1, 0.6] },
];

// "Featured repos" card: a curated list, not every repo. `repo` is owner/name.
// role 'contributor' marks a repo owned by someone else that Haidar worked on.
// `stack` is shown only when GitHub reports no languages for the repo.
export const featuredRepos = [
  { repo: 'darisees/arknova' },
  { repo: 'darisees/ansible-wordpress-and-blog-automations', stack: ['Ansible', 'YAML'] },
  { repo: 'darisees/BRECO-IoT-Project' },
  { repo: 'darisees/aws-lambda-error-monitoring' },
  { repo: 'itsmuhammadfaiz/aerovex-avx01-esp32', role: 'contributor' }, // Microprocessor & Microcontroller course
  { repo: 'itsmuhammadfaiz/SISTEM-MONITORING-RUANGAN', role: 'contributor' }, // Intro to Information Security course
];

// "Selected systems". Stars and last push come from the GitHub API.
export const projects = [
  {
    repo: 'ansible-wordpress-and-blog-automations',
    title: 'Ansible WordPress & Blog Automation',
    kind: 'infra · automation',
    desc: 'Automated WordPress and blog deployment on AWS EC2 with Ansible, behind an Application Load Balancer with Auto Scaling.',
    tags: ['AWS EC2', 'Ansible', 'ALB', 'Auto Scaling'],
  },
  {
    repo: 'aws-lambda-error-monitoring',
    title: 'AWS Lambda Error Monitoring',
    kind: 'cloud · observability',
    desc: 'Detects Lambda errors with CloudWatch metric filters and alarms, then sends email alerts through SNS.',
    tags: ['Lambda', 'CloudWatch', 'SNS', 'Python'],
  },
  {
    repo: 'BRECO-IoT-Project',
    title: 'BRECO · Smart Energy Conservation',
    kind: 'iot · TEKRA 2026',
    desc: 'IoT concept that monitors classroom occupancy and electrical load at FILKOM UB, and switches lamps and AC off automatically.',
    tags: ['IoT', 'C++', 'Wokwi'],
  },
  {
    repo: 'arknova',
    title: 'ARKNOVA Website',
    kind: 'web · frontend',
    desc: 'Website for ARKNOVA, a cloud infrastructure startup concept: page structure, UI components, animation, and branding.',
    tags: ['Next.js', 'TypeScript', 'CSS'],
  },
];
