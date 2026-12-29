// Profile data shown on the generated cards. Edit here, not in the card code.

export const profile = {
  user: 'darisees',
  name: 'Haidar Yahya',
  // Banner text, top to bottom.
  location: 'Malang, Indonesia',
  greeting: "Hi, I'm Haidar.",
  tagline: 'From packets to the cloud.',
  about:
    'Computer Engineering at Universitas Brawijaya. I set up networks, automate servers, and keep systems running from the rack to the cloud.',
  role: 'Cloud & Infra / Cloud Solutions Architect Intern @ AWS',
  listenbrainzUser: 'darisee',
  city: { name: 'Malang', country: 'ID', lat: -7.98, lon: 112.63, tz: 'Asia/Jakarta', tzLabel: 'WIB', bmkgAdm4: '35.73.02.1001' }, // BMKG village code: Klojen, Kota Malang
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
  { name: 'Cloud & Infrastructure', cidr: '10.0.1.0/24', items: ['AWS', 'Linux', 'Docker', 'Proxmox', 'Nginx', 'WSL', { name: 'Azure', learning: true }, { name: 'Kubernetes', learning: true }, { name: 'Terraform', learning: true }] },
  { name: 'Networking', cidr: '10.0.2.0/24', items: ['MikroTik', 'Cisco', 'Tailscale'] },
  { name: 'Observability', cidr: '10.0.3.0/24', items: ['Prometheus', 'Grafana'] },
  { name: 'IoT & Embedded', cidr: '10.0.4.0/24', items: ['ESP32', 'Arduino'] },
  { name: 'Backend & Data', cidr: '10.0.5.0/24', items: ['Node.js', 'PostgreSQL', 'SQL Server', 'Python', 'C++'] },
  { name: 'Frontend', cidr: '10.0.6.0/24', items: ['TypeScript', 'React', 'Next.js', 'Tailwind CSS'] },
  { name: 'Automation', cidr: '10.0.7.0/24', items: ['Ansible', 'n8n', 'Bash', 'PowerShell', 'Git', 'GitHub Actions'] },
  { name: 'Design', cidr: '10.0.8.0/24', items: ['Figma'] },
];

// Two rows of subnets, with relative box widths.
export const stackRows = [
  { groups: [0, 1, 2, 3], weights: [412, 160, 164, 168] },
  { groups: [4, 5, 6, 7], weights: [260, 245, 260, 139] },
];

// "Latest repos" card. Every public, non-archived repo Haidar owns is included
// automatically (except the profile repo and featuredExclude), so a new repo shows
// up without editing this file. List a repo here only to add something extra:
// role 'contributor' marks a repo owned by someone else that Haidar worked on, and
// `stack` is shown only when GitHub reports no languages for the repo.
export const featuredRepos = [
  { repo: 'darisees/ansible-wordpress-and-blog-automations', stack: ['Ansible', 'YAML'] },
  { repo: 'itsmuhammadfaiz/aerovex-avx01-esp32', role: 'contributor' }, // Microprocessor & Microcontroller course
  { repo: 'itsmuhammadfaiz/secure-room-monitor-esp32', role: 'contributor' }, // Intro to Information Security course
];

// Own repos to keep off the "Latest repos" card, as owner/name.
export const featuredExclude = [];

// "Selected systems" card. An own repo is shown when it has the GitHub topic
// below; add or remove the topic on GitHub to change the card, no code edit needed.
// The four most recently pushed showcase repos are shown.
export const showcaseTopic = 'showcase';

// Extra details per repo (owner/name). Title, kind, desc and tags here win over
// what GitHub reports; a repo without an entry uses its name, its About text and
// its other topics. `pin: true` shows a repo without the topic, for team repos
// owned by someone else, where only the owner can add topics.
export const projects = [
  {
    repo: 'darisees/arknova',
    title: 'ARKNOVA Website',
    kind: 'web · frontend',
    desc: 'Website for ARKNOVA, a cloud infrastructure startup concept: page structure, UI components, animation, and branding.',
    tags: ['Next.js', 'TypeScript', 'CSS'],
  },
  {
    repo: 'itsmuhammadfaiz/aerovex-avx01-esp32',
    pin: true,
    title: 'AEROVEX AVX-01',
    kind: 'iot · embedded · team project',
    desc: 'ESP32 air monitor that reads DHT22 and MQ135, then runs a filter fan and alarms when readings cross set limits.',
    tags: ['ESP32', 'C++', 'DHT22', 'MQ135'],
  },
  {
    // Team repo, not pinned for now: set pin: true to show it again.
    repo: 'itsmuhammadfaiz/secure-room-monitor-esp32',
    title: 'Secure Room Monitor',
    kind: 'iot · security · team project',
    desc: 'PIR motion alerts between two ESP32 boards over ESP-NOW, encrypted with TinyJAMBU-128 and signed with ECDSA.',
    tags: ['ESP32', 'ESP-NOW', 'TinyJAMBU', 'ECDSA', 'Blynk'],
  },
  {
    repo: 'darisees/ansible-wordpress-and-blog-automations',
    title: 'Ansible WordPress & Blog Automation',
    kind: 'infra · automation',
    desc: 'Automated WordPress and blog deployment on AWS EC2 with Ansible, behind an Application Load Balancer with Auto Scaling.',
    tags: ['AWS EC2', 'Ansible', 'ALB', 'Auto Scaling'],
  },
  {
    repo: 'darisees/homelab-monitoring',
    title: 'Homelab Monitoring',
    kind: 'infra · observability',
    desc: 'Docker Compose homelab on a laptop: Nginx, n8n and PostgreSQL with backups, watched by Prometheus and Grafana.',
    tags: ['Docker', 'Prometheus', 'Grafana', 'n8n'],
  },
  {
    repo: 'darisees/TuxNap',
    title: 'TuxNap',
    kind: 'sysadmin · windows',
    desc: 'Stops WSL and Docker cleanly while a game or heavy app runs, and brings the same containers back afterwards.',
    tags: ['PowerShell', 'WSL 2', 'Docker', 'WPF'],
  },
];
