// Everything the site says lives here. Edit this file to update the portfolio.

export const person = {
  first: 'Munna',
  last: 'Kumar',
  intro: 'I build inside Dynamics\u00a0365 Finance & Operations, and I make the React apps that talk to it.',
  now: 'Consultant at EY',
  email: 'munnapandit2002@gmail.com',
  linkedin: 'https://www.linkedin.com/in/immunnapandit/',
  github: 'https://github.com/immunnapandit',
};

export const ticker = ['X++', 'Dynamics 365', 'OData', 'Electronic Reporting', 'React', 'Next.js', 'Node.js', 'MongoDB', 'Azure', 'Entra ID', 'Azure DevOps', 'Power Platform'];

export const about = {
  text: [
    'I started in 2023 on the support side at GE Vernova, looking after servers, switches and people whose computers had stopped working. A few months later I moved to AtiSunya in Noida and started writing X++.',
    'At a startup you don’t get to do just one thing, so I also built web front ends there. That mix is still how I work today: I’m comfortable inside the ERP, and I’m comfortable with whatever has to talk to it.',
  ],
  notes: [
    { big: '6', small: 'Microsoft certifications', color: 'sun' },
    { big: '8.23', small: 'CGPA out of 10 in B.Tech', color: 'mint' },
    { big: '2023', small: 'the year I started in IT', color: 'pink' },
  ],
};

export const experience = [
  { when: 'Sept 2026 to now', title: 'Consultant', org: 'EY', now: true, color: 'sun', points: ['Dynamics 365 Finance & Operations development in X++.', 'Integrations, and the web applications that work alongside the ERP.'] },
  {
    when: 'Jan 2024 to 2026', title: 'Technical consultant', org: 'AtiSunya, Noida', color: 'mint',
    points: [
      'Helped design and build custom Finance & Operations features in X++.',
      'Worked on OData integrations with external applications.',
      'Helped configure Electronic Reporting for business and regulatory reports.',
      'Built front ends with React, Next.js and Radix UI.',
    ],
  },
  { when: 'Aug to Dec 2023', title: 'M&S engineer', org: 'GE Vernova, Noida (through TeamLease)', color: 'pink', points: ['Resolved hardware, software and network issues for end users.', 'Configured and patched servers, switches and firewalls.'] },
  { when: '2019 to 2023', title: 'B.Tech, Computer Science', org: 'IES College of Technology, Bhopal', color: 'sky', points: ['Computer Science and Engineering.', 'Graduated with a CGPA of 8.23 out of 10.'] },
];

export const skills = [
  { art: 'Invoice', color: 'sun', title: 'Finance & Operations', text: 'Extensions, batch jobs and business logic, plus Electronic Reporting for business and regulatory reports.', tools: ['X++', 'Visual Studio', 'LCS'] },
  { art: 'Plug', color: 'pink', title: 'Integrations', text: 'Getting data in and out of Dynamics 365 without anyone retyping it.', tools: ['OData', 'Custom services', 'REST'] },
  { art: 'Browser', color: 'sky', title: 'Web apps', text: 'Front ends mostly, and the back end when a project needs one.', tools: ['React', 'Next.js', 'Node.js', 'MongoDB'] },
  { art: 'Cloud', color: 'mint', title: 'Cloud', text: 'Virtual machines, Entra ID, and pipelines that take code to an environment.', tools: ['Azure', 'Azure DevOps', 'Git'] },
];

export const featured = {
  name: 'StudyNotion',
  text: 'A learning platform for students and instructors. I worked on the front end for both sides: course pages, wishlist and checkout for students, and the dashboard and course management screens for instructors.',
  tools: ['React', 'Redux', 'Tailwind CSS', 'Node.js', 'MongoDB'],
  link: 'https://github.com/immunnapandit/StudyNotion',
  shots: [
    { src: '/images/work/studynotion-home.webp', label: 'Home page' },
    { src: '/images/work/studynotion-courses.webp', label: 'Courses page' },
    { src: '/images/work/studynotion-login.webp', label: 'Login page' },
  ],
};

export const projects = [
  { art: 'Bowl', color: 'coral', name: 'Food Junction', text: 'A responsive restaurant app that reads its listings and menus from Swiggy’s API.', tools: ['React', 'Redux', 'Tailwind CSS'], link: 'https://github.com/immunnapandit/Food_Junction_App' },
  { art: 'Ring', color: 'lilac', name: 'Custom jewellery shop', text: 'Online shop with Stripe checkout, product search and filters, and an admin dashboard for stock, orders and analytics.', tools: ['Next.js', 'MongoDB', 'Stripe'] },
  { art: 'Popcorn', color: 'sun', name: 'Film recommender', text: 'Suggests films using the Embarrassingly Shallow Autoencoder algorithm, evaluated on datasets including Netflix and Million Song.', tools: ['Python'] },
];

export const certificates = [
  { code: 'MB-500', name: 'Finance and Operations Apps Developer Associate', earned: 'September 2025' },
  { code: 'PL-900', name: 'Power Platform Fundamentals', earned: 'September 2025' },
  { code: 'AI-900', name: 'Azure AI Fundamentals', earned: 'June 2025' },
  { code: 'DP-900', name: 'Azure Data Fundamentals', earned: 'June 2025' },
  { code: 'AZ-900', name: 'Azure Fundamentals', earned: 'October 2024' },
  { code: 'MS-900', name: 'Microsoft 365 Fundamentals', earned: 'September 2024' },
];
