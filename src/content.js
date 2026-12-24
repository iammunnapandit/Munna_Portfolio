// Everything the site says lives here. Edit this file to update the portfolio.

export const person = {
  name: 'Munna Kumar',
  // the middle part is the highlighted one
  headline: ['I build and extend ', 'Dynamics\u00a0365', ' for growing businesses'],
  intro: 'I’m Munna Kumar, a consultant at EY. I write X++ inside Dynamics 365, build the integrations around it, and create the React apps in front of it.',
  email: 'munnapandit2002@gmail.com',
  linkedin: 'https://www.linkedin.com/in/immunnapandit/',
  github: 'https://github.com/immunnapandit',
};

export const stats = [
  { big: '3+ years', small: 'in IT and ERP' },
  { big: '6', small: 'Microsoft certifications' },
  { big: 'Full stack', small: 'X++, React, Node.js' },
];

export const about = {
  title: 'I help business software do what the business needs',
  text: [
    'Most of my work happens in Dynamics 365 Finance & Operations. Someone needs an order, a transfer or a report to behave a certain way, and I make the system do it.',
    'When the job belongs inside the ERP, I write it in X++. When data comes from outside, I build the integration. And when people need a simpler screen, I build a web app for it.',
  ],
  facts: [
    ['Now', 'Consultant, EY'],
    ['Before', 'Technical consultant, AtiSunya'],
    ['Degree', 'B.Tech, Computer Science and Engineering'],
    ['Certified in', 'Dynamics 365, Azure, Microsoft 365 and Power Platform'],
  ],
};

export const skills = [
  { title: 'Dynamics 365 F&O', text: 'Extensions, batch jobs and business logic in X++, plus Electronic Reporting for business and regulatory reports.', tools: ['X++', 'Electronic Reporting', 'LCS', 'Visual Studio'] },
  { title: 'Integrations', text: 'Connecting outside applications to Dynamics 365, so data moves between systems without anyone retyping it.', tools: ['OData', 'Custom services', 'REST APIs'] },
  { title: 'Web apps', text: 'Front ends and back ends for tools people open every day, from learning platforms to online shops.', tools: ['React', 'Next.js', 'Node.js', 'MongoDB'] },
  { title: 'Cloud and delivery', text: 'Virtual machines, sign-in with Entra ID, and getting code from a repository to a running environment.', tools: ['Azure', 'Azure DevOps', 'Git', 'SQL', 'Python'] },
];

export const experience = [
  { when: 'Sept 2026 to now', title: 'Consultant', org: 'EY', now: true, points: ['Dynamics 365 Finance & Operations development in X++.', 'Integrations, and the web applications that work alongside the ERP.'] },
  {
    when: 'Jan 2024 to 2026', title: 'Technical consultant', org: 'AtiSunya, Noida',
    points: [
      'Helped design and build custom Finance & Operations features in X++.',
      'Worked on OData integrations with external applications.',
      'Helped configure Electronic Reporting for business and regulatory reports.',
      'Built front ends with React, Next.js and Radix UI.',
    ],
  },
  { when: 'Aug to Dec 2023', title: 'M&S engineer', org: 'GE Vernova, Noida (through TeamLease)', points: ['Resolved hardware, software and network issues for end users.', 'Configured and patched servers, switches and firewalls.'] },
  { when: '2019 to 2023', title: 'B.Tech, Computer Science and Engineering', org: 'IES College of Technology, Bhopal', points: ['Graduated with a CGPA of 8.23 out of 10.'] },
];

export const featured = {
  name: 'StudyNotion',
  text: 'A learning platform for students and instructors. I worked on the front end for both sides: course pages, wishlist and checkout for students, and the dashboard and course management screens for instructors.',
  tools: ['React', 'Redux', 'Tailwind CSS', 'Node.js', 'MongoDB'],
  link: 'https://github.com/immunnapandit/StudyNotion',
  main: { src: '/images/work/studynotion-home.webp', alt: 'StudyNotion home page with the headline Empower Your Future with Coding Skills' },
};

export const projects = [
  { name: 'Food Junction', text: 'A responsive restaurant app that reads its listings and menus from Swiggy’s API.', tools: ['React', 'Redux', 'Tailwind CSS'], link: 'https://github.com/immunnapandit/Food_Junction_App' },
  { name: 'Custom jewellery shop', text: 'Online shop with Stripe checkout, product search and filters, and an admin dashboard for stock, orders and analytics.', tools: ['Next.js', 'MongoDB', 'Stripe'] },
  { name: 'Film recommender', text: 'Suggests films using the Embarrassingly Shallow Autoencoder algorithm, evaluated on datasets including Netflix and Million Song.', tools: ['Python'] },
];

export const certificates = [
  { code: 'MB-500', name: 'Dynamics 365: Finance and Operations Apps Developer Associate', earned: 'September 2025' },
  { code: 'PL-900', name: 'Power Platform Fundamentals', earned: 'September 2025' },
  { code: 'AI-900', name: 'Azure AI Fundamentals', earned: 'June 2025' },
  { code: 'DP-900', name: 'Azure Data Fundamentals', earned: 'June 2025' },
  { code: 'AZ-900', name: 'Azure Fundamentals', earned: 'October 2024' },
  { code: 'MS-900', name: 'Microsoft 365 Fundamentals', earned: 'September 2024' },
];
