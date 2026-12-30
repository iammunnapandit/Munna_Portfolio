// About, Contact, Privacy and Terms. Change the words here; change `updated` when you do.
import { h } from './html.js';
import { day } from './words.js';
import { author } from './pages.js';
import { adsId } from './shell.js';
import { person, certificates } from '../src/content.js';

export const updated = Date.UTC(2026, 11, 30);
const mail = h`<a href="mailto:${person.email}">${person.email}</a>`;
const out = (to, label) => h`<a href="${to}" target="_blank" rel="noopener">${label}</a>`;
const page = (heading, lead, body) => h`<div class="wrap info"><h1 class="title">${heading}</h1>${lead && h`<p class="lead">${lead}</p>`}<div class="prose">${body}</div></div>`;

const about = (site) => ({
  title: 'About Munna Kumar, who writes this blog', description: 'Munna Kumar is a Dynamics 365 Finance & Operations consultant from Bihar, India. What he works on and what this blog covers.', path: '/about', here: '/about',
  data: [{ '@context': 'https://schema.org', '@type': 'ProfilePage', url: `${site}/about`, mainEntity: { ...author(site), knowsAbout: ['X++', 'Dynamics 365 Finance & Operations', 'OData integrations', 'Azure', 'React'], hasCredential: [...certificates.main, ...certificates.basics].map((c) => ({ '@type': 'EducationalOccupationalCredential', name: `${c.code}: ${c.name}`, credentialCategory: 'certification', url: c.link, recognizedBy: { '@type': 'Organization', name: c.code.startsWith('GH') ? 'GitHub' : 'Microsoft' } })) } }],
  body: h`<div class="wrap info"><div class="about-top"><img src="/images/munna-face.webp" width="190" height="190" alt="Munna Kumar" /><div><h1 class="title">I’m Munna</h1>
    <p class="lead">I’m a Dynamics 365 Finance & Operations consultant from Bihar, India. I write X++ at work, and React when something outside the ERP has to talk to it.</p></div></div>
    <div class="prose">
    <h2>What I write about</h2>
    <p>Mostly the things I had to work out for myself: X++ and Finance & Operations development, OData and other integrations, Azure, and building web apps. I use easy words, so you don’t need to be an expert to follow.</p>
    <h2>Where I’ve worked</h2>
    <p>I started in 2023 on the support side at GE Vernova, looking after servers, switches and people whose computers had stopped working. In January 2024 I joined AtiSunya in Noida and started writing X++. As it was a startup, I built web front ends there too. In September 2026 I joined EY as a consultant.</p>
    <h2>Certifications</h2>
    <ul>${certificates.main.map((c) => h`<li>${out(c.link, `${c.code}, ${c.name}`)}</li>`)}</ul>
    <p>The rest are on <a href="/#certificates">my portfolio</a>, along with my projects.</p>
    <h2>My views, not my employer’s</h2>
    <p>I write this blog in my own time. What I say here is my own opinion, not that of EY, Microsoft or anyone I’ve worked for, and I don’t write about clients.</p>
    <h2>Get in touch</h2>
    <p>If something in a post is wrong or didn’t work for you, <a href="/contact">tell me</a> and I’ll fix it.</p></div></div>`,
});

const contact = () => ({
  title: 'Contact Munna Kumar', description: 'Email Munna Kumar, a Dynamics 365 Finance & Operations consultant, with a question about a post, a correction or a project you’d like help with.', path: '/contact', here: '/contact',
  body: page('Write to me', 'A question about a post, a mistake you’ve spotted, or a project you’d like help with: email is the best way.', h`
    <p class="big-mail">${mail}</p>
    <h2>If it’s about a post</h2>
    <p>Send me the link, what you expected and what happened instead. For X++, the exact error text and your application version help a lot. Please leave out passwords, customer names and real business data.</p>
    <h2>Elsewhere</h2>
    <ul><li>${out(person.linkedin, 'LinkedIn')}</li><li>${out(person.github, 'GitHub')}</li><li>${out(person.youtube, 'YouTube')}</li></ul>`),
});

const privacy = (site, settings) => ({
  title: 'Privacy policy | Munna Kumar', description: 'What munnakumar.in stores, who else receives data when you visit, and how to ask about it.', path: '/privacy',
  body: page('Privacy policy', `Last updated ${day(updated)}`, h`
    <p>This policy covers munnakumar.in, which is run by me, Munna Kumar. You can read everything here without an account, and nothing here asks for your phone number.</p>
    <h2>What is kept in your browser</h2>
    <p>The site remembers whether you chose light or dark paper, and whether you’ve already seen the opening page. That stays in your own browser and isn’t sent to me. Clearing your browser’s data for this site removes it.</p>
    <h2>Hosting</h2>
    <p>The site runs on Cloudflare. To deliver pages and keep the site safe, Cloudflare processes technical details such as your IP address, your browser type and the page you asked for. See ${out('https://www.cloudflare.com/privacypolicy/', 'Cloudflare’s privacy policy')}.</p>
    <h2>Counting visits</h2>
    <p>I use Cloudflare Web Analytics to see how many times pages are opened. It shows me totals: which pages, which countries, which kinds of device and browser, how fast pages load, and which website people came from. It doesn’t show me who you are.</p>
    <p>Each post also has its own counter of how many times it was opened, and of the Yes and No answers to “Was this helpful?”. Only the numbers are kept. Your browser remembers that you answered, so that it doesn’t ask again.</p>
    <h2>Comments</h2>
    <p>If you write a comment, I keep the name and the words you type, and the time. I read it first. If I allow it, your name and comment are public under the post. Write to me if you want it changed or removed.</p>
    <h2>New posts by email</h2>
    <p>If you subscribe, I keep your email address and use it only to tell you about new posts. You get nothing until you confirm. The emails are sent through ${out('https://resend.com/legal/privacy-policy', 'Resend')}. Every email has a link that stops them and deletes your address here.</p>
    <h2>Tools</h2>
    <p>What you type into the tools on this site stays in your browser. It isn’t sent to me.</p>
    <h2>Videos</h2>
    <p>Some pages show a YouTube video. Its preview picture comes from YouTube, and the player loads only when you press play. From then on ${out('https://policies.google.com/privacy', 'Google’s privacy policy')} applies.</p>
    <h2>Advertising</h2>
    ${adsId(settings) ? h`<p>This blog uses Google AdSense to show ads.</p>
    <ul><li>Third-party vendors, including Google, use cookies to serve ads based on your earlier visits to this website or other websites.</li>
    <li>Google’s advertising cookies let Google and its partners serve ads to you based on your visit to this site and other sites on the internet.</li>
    <li>You can turn off personalised advertising in ${out('https://www.google.com/settings/ads', 'Google’s Ads Settings')}. For other vendors that use cookies for personalised advertising, go to ${out('https://www.aboutads.info/choices/', 'aboutads.info')}.</li>
    <li>Google explains how it uses this data in ${out('https://policies.google.com/technologies/partner-sites', 'How Google uses information from sites that use its services')}.</li></ul>`
      : h`<p>There are no ads on this site at the moment. If that changes, this section will say who shows them and how to turn off personalised ads.</p>`}
    <h2>Links and share buttons</h2>
    <p>The share buttons are ordinary links. LinkedIn or WhatsApp learns about you only if you press one. Other websites I link to have their own policies.</p>
    <h2>If you email me</h2>
    <p>I use your address and message to reply, and for nothing else. Write to ${mail} if you want to know what I hold about you, or want it deleted.</p>
    <h2>Changes</h2>
    <p>If this policy changes, the new version will be on this page with a new date at the top.</p>`),
});

const terms = () => ({
  title: 'Terms of use | Munna Kumar', description: 'How you can use the posts, code samples and pictures on munnakumar.in, in personal or paid work, and what to check before you rely on them.', path: '/terms',
  body: page('Terms of use', `Last updated ${day(updated)}`, h`
    <p>By using munnakumar.in you agree to these terms.</p>
    <h2>Using the code</h2>
    <p>You can use the code samples from my posts in your own work, including paid work. They come as they are, without any warranty. Test them somewhere safe before they go near a live system.</p>
    <h2>Comments</h2>
    <p>Be polite and stay on the subject. Don’t post secrets, other people’s data or adverts. I choose which comments are shown and can remove them.</p>
    <h2>Using the writing and pictures</h2>
    <p>The posts and pictures are mine unless a post says otherwise. You’re welcome to quote a short part with a link back to the post. Please don’t republish a whole post without asking me.</p>
    <h2>Not professional advice</h2>
    <p>I try to get things right and I correct mistakes when I find them, but software changes and your setup may differ from mine. I’m not responsible for loss or damage that comes from relying on a post.</p>
    <h2>My own views</h2>
    <p>The opinions here are my own. They don’t represent my employer, Microsoft or any other company. Microsoft, Dynamics 365 and Azure are trademarks of the Microsoft group of companies. Other names belong to their owners.</p>
    <h2>Links and ads</h2>
    <p>I don’t control the websites I link to, or the content of any ads shown here.</p>
    <h2>Questions</h2>
    <p>Write to ${mail}.</p>`),
});

export const info = { '/about': about, '/contact': contact, '/privacy': privacy, '/terms': terms };
