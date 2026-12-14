// Local admin for the portfolio. Run it with `npm run admin` and open the address it prints.
// It edits the same files the site reads (src/content, src/data/site.json) and never goes online:
// storage is "local", the admin is loaded only when ADMIN=1, and the production build excludes it.
import { config, collection, singleton, fields } from '@keystatic/core';

const order = fields.integer({ label: 'Order', description: 'Lower numbers come first.', defaultValue: 100 });
const placeholder = fields.checkbox({ label: 'Placeholder', description: 'Tick while the content is still a TODO.', defaultValue: false });
const body = (label = 'Full write-up') =>
  fields.mdx({ label, options: { image: { directory: 'public/images/content', publicPath: '/images/content/' } } });

export default config({
  storage: { kind: 'local' },
  ui: {
    brand: { name: 'Portfolio admin' },
    navigation: {
      Site: ['site'],
      Work: ['projects', 'lab', 'posts'],
      Credentials: ['certifications'],
      'Leadership and community': ['organizations', 'communities', 'events', 'testimonials'],
      About: ['experience'],
      'Off the keyboard': ['interests'],
      Stack: ['skills'],
    },
  },

  singletons: {
    site: singleton({
      label: 'Site details',
      path: 'src/data/site',
      format: { data: 'json' },
      schema: {
        name: fields.text({ label: 'Name' }),
        title: fields.text({ label: 'Title' }),
        statement: fields.text({ label: 'Statement', description: 'One specific sentence about what you build and the result it produces. Shown on Home and the recruiter view.', multiline: true }),
        email: fields.text({ label: 'Email' }),
        availability: fields.text({ label: 'Availability', description: 'For example: Open to full-time roles.' }),
        resume: fields.file({ label: 'Resume (PDF)', directory: 'public', publicPath: '/' }),
        github: fields.url({ label: 'GitHub URL' }),
        linkedin: fields.url({ label: 'LinkedIn URL' }),
        formEndpoint: fields.url({ label: 'Contact form endpoint', description: 'A Formspree or Web3Forms URL. The contact form stays disabled until this is set.' }),
        turnstileSiteKey: fields.text({ label: 'Turnstile site key', description: 'Optional spam protection for the contact form.' }),
      },
    }),
  },

  collections: {
    projects: collection({
      label: 'Projects',
      path: 'src/content/projects/*',
      slugField: 'title',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        summary: fields.text({ label: 'One-line summary' }),
        metric: fields.object({
          value: fields.text({ label: 'Value', description: 'A real number, for example 40% or 12k.' }),
          label: fields.text({ label: 'What it measures' }),
        }, { label: 'Key metric' }),
        lenses: fields.multiselect({
          label: 'Role lens',
          options: [
            { label: 'Software', value: 'software' }, { label: 'AI', value: 'ai' },
            { label: 'ML', value: 'ml' }, { label: 'Cloud', value: 'cloud' },
          ],
          defaultValue: ['software'],
        }),
        featured: fields.checkbox({ label: 'Featured on Home', defaultValue: false }),
        order,
        link: fields.url({ label: 'Link', description: 'Where a click goes: live site, App Store, Play Store. Leave empty to open the case study page.' }),
        cover: fields.image({ label: 'Cover screenshot', directory: 'public/projects', publicPath: '/projects/' }),
        coverBg: fields.text({ label: 'Logo background colour', description: 'Only for a white logo: the colour behind it, as a hex like #213C51. Leave empty for the default dark panel.' }),
        macScreenshot: fields.image({ label: 'MacBook screenshot', description: 'Shown inside a MacBook on the case study page. Best at 16:10, e.g. 2880 × 1800.', directory: 'public/projects', publicPath: '/projects/' }),
        phoneScreenshot: fields.image({ label: 'iPhone screenshot', description: 'Shown inside an iPhone on the case study page. Best at 9:19.5, e.g. 1290 × 2796.', directory: 'public/projects', publicPath: '/projects/' }),
        role: fields.text({ label: 'My role' }),
        stack: fields.array(fields.text({ label: 'Technology' }), {
          label: 'Stack', description: 'Up to 8. The first 5 show on previews.', itemLabel: (p) => p.value, validation: { length: { max: 8 } },
        }),
        links: fields.object({
          demo: fields.url({ label: 'Demo URL' }),
          repo: fields.url({ label: 'Repository URL' }),
        }, { label: 'Case study links' }),
        status: fields.select({
          label: 'Status', description: 'Shown on the project card.',
          options: [{ label: 'Not set', value: '' }, { label: 'Shipped', value: 'Shipped' }, { label: 'In progress', value: 'In progress' }, { label: 'Concept', value: 'Concept' }, { label: 'Archived', value: 'Archived' }],
          defaultValue: '',
        }),
        category: fields.text({ label: 'Category', description: 'For example: Web app, Mobile app, Machine learning.' }),
        architecture: fields.array(
          fields.object({
            name: fields.text({ label: 'Part', description: 'For example: Frontend, API, Database.' }),
            role: fields.text({ label: 'What it is responsible for', multiline: true }),
            layer: fields.integer({ label: 'Column', description: '0 is the left-most column (for example the client), 1 the next, and so on.', defaultValue: 0 }),
            connectsTo: fields.array(fields.text({ label: 'Part name' }), { label: 'Talks to', description: 'Names of other parts, spelled exactly as above.', itemLabel: (p) => p.value }),
          }),
          { label: 'Architecture diagram', description: 'Optional. Becomes an interactive diagram on the case study. Real parts only.', itemLabel: (p) => p.fields.name.value },
        ),
        results: fields.array(
          fields.object({ value: fields.text({ label: 'Number', description: 'For example: 88%' }), label: fields.text({ label: 'What it measures' }) }),
          { label: 'Key results', description: 'Optional. Up to four headline numbers, shown big at the top of the case study. Real numbers only.', itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value}`, validation: { length: { max: 4 } } },
        ),
        choices: fields.array(
          fields.object({ tech: fields.text({ label: 'Technology' }), reason: fields.text({ label: 'Why it was chosen', multiline: true }) }),
          { label: 'Technology choices', description: 'Optional. What you chose and why.', itemLabel: (p) => p.fields.tech.value },
        ),
        placeholder,
        content: body('Case study'),
      },
    }),

    lab: collection({
      label: 'Lab',
      path: 'src/content/lab/*',
      slugField: 'name',
      format: { contentField: 'content' },
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        why: fields.text({ label: 'Why I built this', description: 'One line.' }),
        cover: fields.image({ label: 'Picture', description: 'Shown on the card. Clicking it opens this page, where you explain how you made it.', directory: 'src/assets/lab', publicPath: '../../assets/lab/' }),
        coverAlt: fields.text({ label: 'Picture description (alt text)' }),
        status: fields.select({
          label: 'Status',
          options: [
            { label: 'Shipped', value: 'Shipped' }, { label: 'In progress', value: 'In progress' },
            { label: 'Experimental', value: 'Experimental' }, { label: 'Archived', value: 'Archived' },
          ],
          defaultValue: 'In progress',
        }),
        demo: fields.url({ label: 'Demo URL' }),
        repo: fields.url({ label: 'Repository URL' }),
        experiment: fields.select({
          label: 'Built-in live demo', description: 'Runs inside the Lab page. Leave as None for an ordinary entry.',
          options: [{ label: 'None', value: '' }, { label: 'Goo filter sandbox', value: 'goo' }],
          defaultValue: '',
        }),
        order,
        placeholder,
        content: body(),
      },
    }),

    posts: collection({
      label: 'Writing',
      path: 'src/content/posts/*',
      slugField: 'title',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        date: fields.date({ label: 'Date', defaultValue: { kind: 'today' } }),
        topics: fields.array(fields.text({ label: 'Topic' }), { label: 'Topics', description: 'Up to 3.', itemLabel: (p) => p.value, validation: { length: { max: 3 } } }),
        summary: fields.text({ label: 'One-sentence summary' }),
        placeholder,
        content: body('Post'),
      },
    }),

    certifications: collection({
      label: 'Certifications',
      path: 'src/content/certifications/*',
      slugField: 'name',
      schema: {
        name: fields.slug({ name: { label: 'Full official name' } }),
        issuer: fields.text({ label: 'Issuer', description: 'For example Amazon Web Services, NVIDIA, Anthropic, Pearson. Provider logos come from this name.' }),
        category: fields.text({ label: 'Category', description: 'The section heading on the page: AI, Cloud, Engineering...' }),
        date: fields.text({ label: 'Year earned', description: 'For example 2026.' }),
        credentialId: fields.text({ label: 'Credential ID' }),
        level: fields.text({ label: 'Level', description: 'Optional, for example Foundational.' }),
        icon: fields.text({ label: 'Icon', description: 'Any Lucide icon name from lucide.dev, for example cloud. Used when the provider has no logo.', defaultValue: 'award' }),
        verifyUrl: fields.url({ label: 'Verify URL' }),
        expires: fields.text({ label: 'Expires', description: 'Optional, if the credential expires. For example 2029.' }),
        projects: fields.multiRelationship({ label: 'Applied in projects', collection: 'projects' }),
        order,
        placeholder,
      },
    }),

    organizations: collection({
      label: 'Organizations (roadmap)',
      path: 'src/content/organizations/*',
      slugField: 'name',
      format: { contentField: 'content' },
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        role: fields.text({ label: 'Role' }),
        place: fields.text({ label: 'Place' }),
        start: fields.text({ label: 'Start', description: 'For example July 2025.' }),
        end: fields.text({ label: 'End', description: 'For example June 2026, or Present.', defaultValue: 'Present' }),
        summary: fields.text({ label: 'One-line summary' }),
        metrics: fields.array(
          fields.object({ value: fields.text({ label: 'Value', description: 'For example 700+' }), label: fields.text({ label: 'Label' }) }),
          { label: 'Metrics', description: 'Up to 3. Real numbers only.', itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value}`, validation: { length: { max: 3 } } },
        ),
        cover: fields.image({ label: 'Photo (detail page only)', directory: 'src/assets/leadership', publicPath: '../../assets/leadership/' }),
        coverAlt: fields.text({ label: 'Photo description (alt text)' }),
        order,
        placeholder,
        content: body('Highlights'),
      },
    }),

    communities: collection({
      label: 'Communities',
      path: 'src/content/communities/*',
      slugField: 'name',
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        line: fields.text({ label: 'One line', description: 'What it is, or your part in it.' }),
        since: fields.text({ label: 'Since', description: 'Optional, for example Member since 2024.' }),
        url: fields.url({ label: 'Website', description: 'A click on the card goes here.' }),
        logo: fields.image({ label: 'Logo', directory: 'src/assets/communities', publicPath: '../../assets/communities/' }),
        logoAlt: fields.text({ label: 'Logo description (alt text)' }),
        order,
        placeholder,
      },
    }),

    events: collection({
      label: 'Events and talks',
      path: 'src/content/events/*',
      slugField: 'name',
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        date: fields.text({ label: 'Date' }),
        role: fields.text({ label: 'My role', description: 'Speaker, organizer, mentor...' }),
        link: fields.url({ label: 'Slides or photos link' }),
        order,
        placeholder,
      },
    }),

    testimonials: collection({
      label: 'Testimonials',
      path: 'src/content/testimonials/*',
      slugField: 'author',
      schema: {
        author: fields.slug({ name: { label: 'Name' } }),
        role: fields.text({ label: 'Role and company' }),
        quote: fields.text({ label: 'Quote', description: 'Real quotes only, with permission.', multiline: true }),
        order,
        placeholder,
      },
    }),

    experience: collection({
      label: 'Timeline',
      path: 'src/content/experience/*',
      slugField: 'title',
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        org: fields.text({ label: 'Company or school' }),
        start: fields.text({ label: 'Start' }),
        end: fields.text({ label: 'End', defaultValue: 'Present' }),
        kind: fields.select({
          label: 'Kind',
          options: [{ label: 'Role', value: 'role' }, { label: 'Education', value: 'education' }, { label: 'Milestone', value: 'milestone' }],
          defaultValue: 'role',
        }),
        order: fields.integer({ label: 'Order', description: 'Lower numbers are more recent.', defaultValue: 100 }),
        placeholder,
      },
    }),

    skills: collection({
      label: 'Tech stack',
      path: 'src/content/skills/*',
      slugField: 'group',
      schema: {
        group: fields.slug({ name: { label: 'Group', description: 'A heading on the Stack page: Languages, AI / ML, Cloud / DevOps, Data, Tools...' } }),
        items: fields.array(
          fields.object({
            name: fields.text({ label: 'Skill' }),
            status: fields.select({
              label: 'Status', description: 'Mark technologies you are still learning, so visitors can tell them apart.',
              options: [{ label: 'Using', value: 'using' }, { label: 'Learning', value: 'learning' }], defaultValue: 'using',
            }),
            note: fields.text({ label: 'How I use it', description: 'One line, in your own words. Shown when a visitor selects it.' }),
            projects: fields.multiRelationship({ label: 'Used in projects', collection: 'projects' }),
          }),
          { label: 'Technologies', description: 'Type the usual name, for example TypeScript or Next.js. The logo is found automatically.', itemLabel: (p) => p.fields.name.value },
        ),
        order,
        placeholder,
      },
    }),

    interests: collection({
      label: 'Interests',
      path: 'src/content/interests/*',
      slugField: 'title',
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        line: fields.text({ label: 'One short, specific sentence' }),
        photos: fields.array(
          fields.object({
            src: fields.image({ label: 'Photo', directory: 'src/assets/interests', publicPath: '../../assets/interests/' }),
            alt: fields.text({ label: 'Description (alt text)' }),
          }),
          { label: 'Photos', description: 'Up to 3. Click on the card cycles through them.', itemLabel: (p) => p.fields.alt.value, validation: { length: { max: 3 } } },
        ),
        visual: fields.select({
          label: 'Visual',
          description: 'Elevation draws a trail profile. Rally shows the badminton scene.',
          options: [{ label: 'None', value: 'none' }, { label: 'Elevation profile', value: 'elevation' }, { label: 'Badminton rally', value: 'rally' }],
          defaultValue: 'none',
        }),
        elevation: fields.array(fields.number({ label: 'Elevation (m)' }), { label: 'Elevation profile', description: 'Heights along the trail, left to right. Used with the elevation visual.', itemLabel: (p) => String(p.value ?? '') }),
        score: fields.text({ label: 'Memorable score', description: 'For the rally visual, for example 21–19.' }),
        stats: fields.array(
          fields.object({
            value: fields.number({ label: 'Number', validation: { isRequired: true } }),
            unit: fields.text({ label: 'Unit', description: 'Optional, for example km.' }),
            label: fields.text({ label: 'Label' }),
          }),
          { label: 'Stats', description: 'Up to 2. Real numbers only.', itemLabel: (p) => `${p.fields.value.value ?? ''} ${p.fields.label.value}`, validation: { length: { max: 2 } } },
        ),
        order,
        placeholder,
      },
    }),
  },
});
