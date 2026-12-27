// Everything the site says lives here. Edit this file to update the portfolio.

export const person = {
  first: 'Munna',
  last: 'Kumar',
  intro: 'I build inside Dynamics\u00a0365 Finance & Operations, and I make the React apps that talk to it.',
  now: { role: 'Consultant at', org: 'EY', logo: 'ey' },
  email: 'munnapandit2002@gmail.com',
  linkedin: 'https://www.linkedin.com/in/immunnapandit/',
  github: 'https://github.com/immunnapandit',
  youtube: 'https://www.youtube.com/@techwithmunnapandit',
};

export const ticker = ['X++', 'Dynamics 365', 'OData', 'Electronic Reporting', 'React', 'Next.js', 'Node.js', 'MongoDB', 'Azure', 'Entra ID', 'Azure DevOps', 'Power Platform', 'PostgreSQL', 'GitHub'];

export const about = {
  text: [
    'I started in 2023 on the support side at GE Vernova, looking after servers, switches and people whose computers had stopped working. A few months later I moved to AtiSunya in Noida and started writing X++.',
    'At a startup you don’t get to do just one thing, so I also built web front ends there. That mix is still how I work today: I’m comfortable inside the ERP, and I’m comfortable with whatever has to talk to it. In September 2026 I joined EY as a consultant.',
  ],
  notes: [
    { big: '3+ years', small: 'in ERP and web development', color: 'sun' },
    { big: '10', small: 'Microsoft and GitHub certifications', color: 'mint' },
    { big: '28K', small: 'people follow me on LinkedIn', color: 'pink' },
  ],
};

// logo: the file name in src/logos, without .png or .svg. Until the file is there, the name is shown.
export const experience = [
  { when: 'Sept 2026 to now', title: 'Consultant', org: 'EY', logo: 'ey', now: true, color: 'sun', points: ['Dynamics 365 Finance & Operations development in X++.', 'Integrations, and the web applications that work alongside the ERP.'] },
  {
    when: 'Jan 2024 to Aug 2026', title: 'Technical consultant', org: 'AtiSunya', logo: 'atisunya', place: 'Noida', color: 'mint',
    points: [
      'Started as an associate, technical consultant from July 2024.',
      'Helped design and build custom Finance & Operations features in X++.',
      'Worked on OData integrations and Electronic Reporting for business and regulatory reports.',
      'Built front ends with React, Next.js and Radix UI.',
    ],
  },
  { when: 'Aug to Dec 2023', title: 'M&S engineer', org: 'GE Vernova', logo: 'ge-vernova', place: 'Noida, through TeamLease', color: 'pink', points: ['Supported SCADA systems, Linux and Windows servers, and VMware ESXi.', 'Resolved hardware, software and network issues for end users.', 'Configured and patched servers, switches and firewalls.'] },
  { when: '2019 to 2023', title: 'B.Tech, Computer Science', org: 'IES College', logo: 'ies', place: 'IES College of Technology, Bhopal', color: 'sky', points: ['First Division with Honours, CGPA 8.23 out of 10.', 'Volunteered at Smart India Hackathon 2022.'] },
];

export const skills = [
  { art: 'Invoice', color: 'sun', title: 'Finance & Operations', text: 'Extensions, batch jobs and business logic, plus Electronic Reporting for business and regulatory reports.', tools: ['X++', 'Visual Studio', 'LCS'] },
  { art: 'Plug', color: 'pink', title: 'Integrations', text: 'Getting data in and out of Dynamics 365 without anyone retyping it.', tools: ['OData', 'Custom services', 'REST', 'Power Automate'] },
  { art: 'Browser', color: 'sky', title: 'Web apps', text: 'Front ends mostly, and the back end when a project needs one.', tools: ['React', 'Next.js', 'Node.js', 'PostgreSQL', 'MongoDB'] },
  { art: 'Cloud', color: 'mint', title: 'Cloud', text: 'Virtual machines, Entra ID, and pipelines that take code to an environment.', tools: ['Azure', 'Azure Functions', 'Azure DevOps', 'GitHub'] },
];

export const building = {
  name: 'NaukriPatrika',
  status: 'In final testing',
  text: 'A government jobs portal in Hindi and English that I’m building in my spare time. It tells you if you’re eligible, answers questions from the official notification, and gets your photo and signature to the right size.',
  tools: ['Next.js', 'PostgreSQL', 'Prisma'],
  video: { id: 'XKh4aU2AwzI', title: 'NaukriPatrika full demo' },
};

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

// Each one opens the live certificate on Microsoft Learn. The picture is public/certificates/<code>.webp.
const learn = 'https://learn.microsoft.com/api/credentials/share/en-us/';
export const certificates = {
  main: [
    { code: 'MB-500', name: 'Finance and Operations Apps Developer Associate', earned: 'September 2025, renewed 2026', link: `${learn}MunnaKumar-6767/6008A76C59341666` },
    { code: 'AI-200', name: 'Azure AI Cloud Developer Associate', earned: 'July 2026', link: `${learn}MunnaKumar-6767/61AF6C365EF95E8B` },
    { code: 'AZ-104', name: 'Azure Administrator Associate', earned: 'May 2026', link: `${learn}MunnaKumar-6767/D33EC3FF1EFC81A6` },
    { code: 'GH-100', name: 'GitHub Administration', earned: 'May 2026', link: `${learn}MunnaKumar-6767/ADEE571780A44C00` },
  ],
  basics: [
    { code: 'GH-900', name: 'GitHub Foundations', earned: 'May 2026', link: `${learn}MunnaKumar-6767/3600AB3456528F2A` },
    { code: 'PL-900', name: 'Power Platform Fundamentals', earned: 'September 2025', link: `${learn}MunnaKumar-6767/25899B66B6E2AB92` },
    { code: 'AI-900', name: 'Azure AI Fundamentals', earned: 'June 2025', link: `${learn}MunnaKumar-0787/229DCDE424F66A3D` },
    { code: 'DP-900', name: 'Azure Data Fundamentals', earned: 'June 2025', link: `${learn}MunnaKumar-0787/763C45AA7304C927` },
    { code: 'AZ-900', name: 'Azure Fundamentals', earned: 'October 2024', link: `${learn}MunnaKumar-0787/9F3C63F6A8546DDA` },
    { code: 'MS-900', name: 'Microsoft 365 Fundamentals', earned: 'September 2024', link: `${learn}MunnaKumar-0787/D0B9BDCD6EB6CA46` },
  ],
};

export const teaching = {
  when: '18 September 2025, my first public class',
  topics: ['How D365 F&O fits together', 'Development tools and deployment', 'Models, packages and the AOT', 'X++ basics: variables, data types and classes'],
  video: { id: 'YdT1ne4VpQA', title: 'D365 F&O technical demo class' },
};

// Short lines from my LinkedIn recommendations.
export const words = {
  all: 'https://www.linkedin.com/in/immunnapandit/details/recommendations/',
  list: [
    { text: 'He is always willing to help and collaborate whenever needed.', who: 'Anshika Gupta', how: 'worked with me on the same team', color: 'pink' },
    { text: 'He consistently impressed me with his technical capability and dedication.', who: 'Amit Pandit', how: 'worked with me from another team', color: 'sky' },
  ],
};

// The job in the "run me" section. `log` says which line writes which message, in order.
export const job = {
  code: `internal final class AboutMunna
{
    public static void main(Args _args)
    {
        container stack = ['X++', 'OData', 'React', 'Azure'];
        int       certs = 10;

        info('Namaste from Munna!');

        for (int i = 1; i <= conLen(stack); i++)
        {
            info(strFmt('Works with %1', conPeek(stack, i)));
        }

        info(strFmt('Certifications earned: %1', certs));
        warning('Chai is running low.');
    }
}`,
  log: [
    [8, 'Namaste from Munna!'],
    [12, 'Works with X++'], [12, 'Works with OData'], [12, 'Works with React'], [12, 'Works with Azure'],
    [15, 'Certifications earned: 10'],
    [16, 'Chai is running low.', 'warn'],
  ],
};
