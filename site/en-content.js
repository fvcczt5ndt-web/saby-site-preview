/* SABY English content. Every visible string lives here.
 * Integrity rules for this file:
 *   - No clients, testimonials, logos, user counts, revenue, years, awards,
 *     benchmarks, prices or delivery promises.
 *   - The only product claims about المدير الذكي are ones visible in the
 *     published demo at https://almudeer-demo.vercel.app (module list).
 *   - The notary program is described at category level only.
 *   - Each idea is said once. The four modes are explained on the instrument
 *     and nowhere else; no section below restates them.
 */
window.SABY_CONTENT = window.SABY_CONTENT || {};
window.SABY_CONTENT.en = {
  lang: 'en',
  dir: 'ltr',
  meta: {
    title: 'SABY: a technology company building every layer',
    desc: 'SABY is a technology company. We engineer the whole stack: the data model underneath, the rules around it, and every surface on top, from management systems and platforms to websites, stores and mobile apps.',
  },
  nav: {
    label: 'Main navigation',
    links: [
      { href: '#company', text: 'The company' },
      { href: '#build', text: 'Engineering' },
      { href: '#work', text: 'Evidence' },
      { href: '#contact', text: 'Contact' },
    ],
    approachShort: 'Approach',
    cta: 'Start a project',
    langLabel: 'العربية',
    langAria: 'Switch to Arabic',
    menu: 'Open menu',
    close: 'Close menu',
    skip: 'Skip to content',
    home: 'SABY, home',
    newTab: ' (opens in a new tab)',
  },

  hero: {
    title: 'We engineer what your business runs on.',
    lead: 'Systems, sites, stores and apps—built as one.',
    primary: 'Start a project',
    secondary: 'See the engineering',
  },

  /* The instrument: the SABY mark read as a living system. Its four bands
     hold together as the mark and separate into the four modes of the work.
     These four lines are the only place the modes are explained. */
  mark: {
    label: 'SABY capability',
    aria: 'The SABY mark, drawn as four bands. Each band is one mode of the work: systems, websites, stores and apps. Choosing a mode separates the bands into that mode and names what it carries.',
    hint: 'Move the pointer across the mark',
    hintTouch: 'Drag across the mark',
    restLabel: 'One system',
    rest: 'Four modes, one engineered core.',
    modes: [
      { t: 'Systems', d: 'Records, permissions, documents, reports.' },
      { t: 'Websites', d: 'Content, structure, a direct line to the business.' },
      { t: 'Stores', d: 'Catalogue, cart, checkout, back office.' },
      { t: 'Apps', d: 'The same data model, carried onto the phone.' },
    ],
  },

  company: {
    title: 'The engineering under all of it',
    body: [
      'We build the whole product: the interface, the data model under it, and the documents it has to produce. One team stands behind the system, the site, the store and the app, so they stay one system, not four suppliers.',
    ],
    film: {
      caption: 'Authored sequence: the mark, separating into each mode.',
      fallback: 'A silent sequence: the four bands of the SABY mark separate into each mode in turn, then return to the mark.',
    },
  },

  build: {
    title: 'What goes into the work',
    groups: [
      { t: 'Interface', items: ['Arabic-first, right-to-left layouts', 'Bilingual Arabic and English', 'Phone, tablet and desktop', 'Semantic markup, full keyboard operation'] },
      { t: 'Data', items: ['Modelled records, not scattered sheets', 'Excel and CSV import and export', 'One data layer; hosting moves without rebuilding screens'] },
      { t: 'Output', items: ['Official documents and letters, ready to print', 'Reports and summaries', 'Letterheads, stamps and signatures inside the document'] },
      { t: 'Operation', items: ['Roles and permissions', 'Deployment, handover, training on the real screens', 'Changes and follow-up after launch'] },
    ],
  },

  reel: {
    title: 'One system, four modes',
    caption: 'Authored sequence: the SABY mark, separated into the four modes and resolved again. No client screen appears in it.',
    pause: 'Pause the sequence',
    play: 'Play the sequence',
    fallback: 'A silent sequence: the bands of the SABY mark separate through the four modes in turn, then resolve back into the mark.',
  },

  work: {
    title: 'The evidence',

    featured: {
      name: 'al-Mudeer',
      arabicName: 'المدير الذكي',
      subtitle: 'A complete management system for a charity association, fully Arabic, built for a small team’s daily work.',
      modulesLabel: 'In the system',
      modules: [
        'Registry of beneficiary families',
        'Aid: one-off and recurring',
        'Activities and events',
        'Secretariat: minutes, letters, tasks',
        'Finance: income, expenses, reconciliation',
        'Reports and exports',
        'Roles and permissions',
        'Document archive',
      ],
      link: 'Open the live demo',
      href: 'https://almudeer-demo.vercel.app',
      caption: 'Three views of the published demo. The data shown is sample data.',
      altWide: 'al-Mudeer demo, registered families screen: an Arabic table listing family records with code, head of household, need category, children and totals.',
      altPhone: 'al-Mudeer demo on a phone: the same system laid out in a single column with the main menu stacked for touch.',
      altDetail: 'A detail of the al-Mudeer registered families screen: the four totals across the top (120 families, 591 individuals, 705 aid payments, 80,437.000 BD in all), the family-number search box and the row of need-category filters.',
    },

    second: {
      name: 'Smart notary office',
      arabicName: 'مكاتب التوثيق الذكي',
      subtitle: 'A management program for notary offices: parties, instruments, dates, and a searchable archive.',
      figureLabel: 'Record structure, in outline',
      figureNote: 'Structure outline, not a screenshot.',
      fields: [
        { k: 'Transaction', v: 'reference, type, status' },
        { k: 'Parties', v: 'identity, capacity, signature' },
        { k: 'Instrument', v: 'template, clauses, printed copy' },
        { k: 'Dates', v: 'received, executed, archived' },
        { k: 'Attachments', v: 'scanned documents' },
        { k: 'Archive', v: 'reference, retrieval' },
      ],
    },

    indexLabel: 'Site and app work',
    items: [
      { t: 'Restaurant websites', d: 'Menu, branches, hours and ordering links.' },
      { t: 'Service business websites', d: 'For clinics, offices, contractors and agencies.' },
      { t: 'Online stores', d: 'Catalogue, cart, checkout and the back office.' },
      { t: 'Mobile applications', d: 'iOS and Android, on the system’s own data model.' },
    ],
  },

  approach: {
    title: 'From the real workflow to working software',
    steps: [
      { t: 'We read the work as it is', d: 'Who does what, which paper moves, where time goes.' },
      { t: 'We model the records', d: 'What a record is, what it connects to, who may see it.' },
      { t: 'We build it to be used', d: 'Tested on real cases, in your hands early enough to change.' },
      { t: 'We hand it over', d: 'Deployment, training on the real screens, and no lock-in.' },
    ],
  },

  contact: {
    title: 'Tell us what the system has to do',
    text: 'Who will use it, what it replaces, and what has to come out of it.',
    button: 'Email SABY',
    phoneLabel: 'Phone',
    phone: '+973 3660 0911',
    emailLabel: 'Email',
    email: 'info@nexgen.bh',
    langNote: 'Arabic or English.',
  },

  footer: {
    line: 'SABY is part of NEXGEN Holdings.',
    rights: '© 2026 SABY. All rights reserved.',
    top: 'Back to top',
  },
};
