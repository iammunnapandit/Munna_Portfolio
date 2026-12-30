// Small free tools. The page comes from here; the work happens in the reader's browser (src/tools).
import { h } from './html.js';
import { author } from './pages.js';

const crumbs = (site, list) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + path })) });
const ms = (path, label) => h`<a href="https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/data-entities/${path}" target="_blank" rel="noopener">${label}</a>`;
const about = 'Fill a small form and get a ready OData link for Dynamics 365 Finance & Operations: filter, fields, company and sorting. Free, no sign-in.';

const list = () => ({
  title: 'Free tools for Dynamics 365 developers | Munna Kumar', description: 'Small free tools for people who work with Dynamics 365 Finance & Operations. They run in your browser and need no sign-in.', path: '/tools', here: '/tools',
  noindex: true, // one tool only repeats that tool's page; take this out when there are more
  body: h`<div class="wrap info"><h1 class="title">Free tools</h1><p class="lead">Small helpers for Dynamics 365 work. They run in your browser. No sign-in, and nothing you type is sent anywhere.</p>
    <ul class="tool-cards"><li><a href="/tools/odata-link-builder"><b>OData link builder</b><span>Choose the entity, fields and filter. Copy the finished link.</span></a></li></ul></div>`,
});

const odata = (site) => ({
  title: 'D365 OData link builder: filter, select, company | Munna Kumar', description: about, path: '/tools/odata-link-builder', here: '/tools',
  data: [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'D365 OData link builder', url: `${site}/tools/odata-link-builder`, description: about, applicationCategory: 'DeveloperApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, author: author(site) },
    crumbs(site, [['Home', '/'], ['Tools', '/tools'], ['OData link builder', '/tools/odata-link-builder']]),
  ],
  body: h`<div class="wrap info"><h1 class="title">D365 OData link builder</h1><p class="lead">Fill the boxes and copy the link. It works for Dynamics 365 Finance & Operations. Everything stays in your browser.</p>
    <form class="tool-form" data-odata autocomplete="off">
      <div class="tool-two"><label>Your D365 address<input name="root" inputmode="url" placeholder="https://contoso.operations.dynamics.com" spellcheck="false" /><small>You can leave it empty.</small></label>
        <label>Data entity<input name="entity" placeholder="CustomersV3" spellcheck="false" /><small>Use the public collection name.</small></label></div>
      <label>Fields you want<input name="fields" placeholder="CustomerAccount, OrganizationName" spellcheck="false" /><small>Put a comma between them. Empty means all fields, which is slower.</small></label>
      <fieldset><legend>Filter</legend><div data-rules></div>
        <template><div class="rule"><label>Field<input name="field" spellcheck="false" /></label><label>Type<select name="kind"><option value="text">Text</option><option value="number">Number</option><option value="date">Date</option><option value="yesno">Yes or No</option><option value="enum">Other enum</option></select></label><label>Rule<select name="op"></select></label><label>Value<input name="value" /></label><button type="button" class="rule-x" aria-label="Remove this rule">×</button><label class="enum" hidden>Enum name<input name="type" placeholder="SalesStatus" spellcheck="false" /></label></div></template>
        <div class="tool-actions"><button type="button" class="button small paper-button" data-add>Add a rule</button><button type="button" class="button small sun" data-example>Show me an example</button></div>
        <label data-join-row hidden>When there are several rules<select name="join"><option value="and">All of them must be true</option><option value="or">Any one of them is enough</option></select></label></fieldset>
      <div class="tool-three"><label>Sort by<input name="order" placeholder="CustomerAccount" spellcheck="false" /></label><label>Order<select name="way"><option value="asc">A to Z, small to big</option><option value="desc">Z to A, big to small</option></select></label><label>Company<input name="company" placeholder="usmf" maxlength="4" spellcheck="false" /></label></div>
      <div class="tool-two"><label>How many rows<input name="top" type="number" min="1" placeholder="10" /></label><label>Skip the first<input name="skip" type="number" min="0" placeholder="0" /></label></div>
      <label class="checkline"><input type="checkbox" name="all" /><span>Look in every company I can open</span></label>
      <label class="checkline"><input type="checkbox" name="count" /><span>Also tell me how many rows there are</span></label>
      <div class="tool-out"><h2>Your link</h2><output aria-live="polite">Turn on JavaScript to use this tool.</output><p data-notes role="status"></p><button type="button" class="button small sun" data-copy="" data-done="Copied"><span aria-live="polite">Copy link</span></button></div>
    </form>
    <div class="prose">
      <h2>What is an OData link?</h2>
      <p>OData is a way to read D365 data with a normal web address. The address says which data you want. D365 sends the rows back as JSON.</p>
      <p>Every link starts the same way: your D365 address, then <code>/data/</code>, then the name of the entity. After the <code>?</code> you add small instructions.</p>
      <div class="table" tabindex="0" role="region" aria-label="What each part does"><table><thead><tr><th scope="col">Part</th><th scope="col">What it does</th><th scope="col">Example</th></tr></thead><tbody>
        <tr><td><code>$filter</code></td><td>Keeps only the rows you want</td><td><code>CustomerGroupId eq '10'</code></td></tr>
        <tr><td><code>$select</code></td><td>Brings only these fields</td><td><code>CustomerAccount</code></td></tr>
        <tr><td><code>$orderby</code></td><td>Sorts the rows</td><td><code>CustomerAccount desc</code></td></tr>
        <tr><td><code>$top</code></td><td>Stops after this many rows</td><td><code>10</code></td></tr>
        <tr><td><code>$skip</code></td><td>Leaves out the first rows</td><td><code>20</code></td></tr>
        <tr><td><code>cross-company</code></td><td>Looks outside your default company</td><td><code>true</code></td></tr></tbody></table></div>
      <h2>Mistakes this tool saves you from</h2>
      <ul><li><strong>No data from another company.</strong> D365 gives you only your default company. To read another one, you need <code>cross-company=true</code> and a filter on <code>dataAreaId</code>. The tool adds both when you type a company.</li>
        <li><strong>“Contains” doesn’t work.</strong> In D365 you write stars around the word: <code>OrganizationName eq '*retail*'</code>.</li>
        <li><strong>An enum gives an error.</strong> An enum needs its full name, like <code>Microsoft.Dynamics.DataEntities.NoYes'Yes'</code>. You can only use “is” and “is not” with it.</li>
        <li><strong>A name with an apostrophe breaks the link.</strong> <code>O'Neil</code> must be written as <code>'O''Neil'</code>. The tool does this for you.</li></ul>
      <p>These rules come from Microsoft’s page on ${ms('odata', 'OData in Finance & Operations')}. One call gives at most 10,000 rows.</p>
      <h2>How to test the link</h2>
      <p>If you’re signed in to D365 in the same browser, paste the link in a new tab. You should see JSON. From another program you need a token first.</p>
      <p>If you get “not found”, check the entity name. Names must match exactly, with the same capital letters.</p>
      <p>Found a mistake in the tool? <a href="/contact">Tell me</a> and I’ll fix it. You can also read <a href="/blog">my posts about D365</a>.</p>
    </div></div>`,
});

export const tools = { '/tools': list, '/tools/odata-link-builder': odata };
