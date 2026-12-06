/* SABY English content. Every visible string lives here.
 * Integrity rules for this file:
 *   - No clients, testimonials, logos, user counts, revenue, years, awards,
 *     benchmarks, prices or delivery promises.
 *   - The only product claims about المدير الذكي are ones visible in the
 *     published demo at https://almudeer-demo.vercel.app (module list).
 *   - The notary program is described at category level only.
 *   - The stack labels are SABY's own architecture, in SABY's own words:
 *     every one of them is a phrase that already appears in this file.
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
    title: 'We engineer the layers you run on',
    lead: 'One engineered core under every surface: systems, platforms, sites, stores, apps.',
    primary: 'Start a project',
    secondary: 'See the engineering',
  },

  /* the hero instrument: a diagram of SABY's own delivery stack.
     read bottom to top, which is the order the work is actually built in. */
  stack: {
    label: 'The SABY stack',
    aria: 'Diagram of the SABY delivery stack: a data model at the base, rules and permissions above it, documents and reports above that, and four surfaces on top: management systems, websites, online stores and mobile applications. Fine conduits carry data from the base up to each surface.',
    hint: 'Move the pointer to turn the stack',
    hintTouch: 'Drag to turn the stack',
    layers: [
      { t: 'Data model', d: 'Modelled records, one data layer' },
      { t: 'Rules and permissions', d: 'Who may see it, who may change it' },
      { t: 'Documents and reports', d: 'What the system has to produce' },
    ],
    surfaces: [
      { t: 'Management systems', s: 'system' },
      { t: 'Websites', s: 'web' },
      { t: 'Online stores', s: 'store' },
      { t: 'Mobile applications', s: 'app' },
    ],
    foot: 'Built from the base up, in that order.',
  },

  company: {
    title: 'The engineering under all of it',
    body: [
      'We build the whole product: the interface people use, the data model underneath it, and the documents and reports that come out of it.',
      'The same engineering stands behind a management system, a public site, a store and a phone app. That is what makes them one system instead of four suppliers.',
    ],
    film: {
      caption: 'Authored sequence, drawn from the same stack: one core feeding each surface in turn.',
      fallback: 'A silent sequence showing one core feeding each of the four surfaces in turn.',
    },
    ledgerLabel: 'What sits under each surface',
    ledger: [
      { k: 'Management systems', v: 'Records, permissions, documents and reports' },
      { k: 'Websites', v: 'Content, structure, and a direct line to the business' },
      { k: 'Online stores', v: 'Catalogue, cart, checkout, and the back office' },
      { k: 'Mobile applications', v: 'The same data model as the system behind it' },
    ],
    tracks: [
      { t: 'Management systems', d: 'Internal systems for records, operations, finance and reporting.' },
      { t: 'Websites', d: 'Public sites that explain the business and open a direct line to it.' },
      { t: 'Online stores', d: 'Catalogue, cart and checkout, with a back office the owner can run alone.' },
      { t: 'Mobile applications', d: 'Phone apps built together with the system standing behind them.' },
    ],
  },

  build: {
    title: 'What goes into the work',
    lead: 'The parts that decide whether a system survives its first year.',
    groups: [
      { t: 'Interface', items: ['Arabic-first, right-to-left layouts', 'Bilingual Arabic and English', 'Phone, tablet and desktop', 'Semantic markup, full keyboard operation'] },
      { t: 'Data', items: ['Modelled records, not scattered sheets', 'Excel and CSV import and export', 'One data layer, so hosting can move without rebuilding the screens'] },
      { t: 'Output', items: ['Official documents and letters, ready to print', 'Reports and summaries', 'Letterheads, stamps and signatures inside the document'] },
      { t: 'Operation', items: ['Roles and permissions', 'Deployment, handover and training on the real screens', 'Changes and follow-up after launch'] },
    ],
  },

  reel: {
    title: 'The stack, resolving',
    lead: 'A record enters at the base and leaves as the screen somebody works in.',
    caption: 'Authored sequence. The screens in it are captures of the published al-Mudeer demo; the rest is drawn system flow, not a client screenshot.',
    pause: 'Pause the sequence',
    play: 'Play the sequence',
    fallback: 'A silent sequence showing a record moving from the data model up through permissions and documents into the screens people work in.',
  },

  work: {
    title: 'The evidence',
    lead: 'What the stack has produced so far: a published system you can open now, a program for notary offices, and the site, store and app work that runs on the same core.',

    featured: {
      name: 'al-Mudeer',
      arabicName: 'المدير الذكي',
      subtitle: 'A complete management system for a charity association. Fully Arabic, built for the daily work of a small team.',
      body: 'Families and beneficiaries, aid requests and disbursement, activities, the secretariat’s minutes and official letters, finance and reporting. One system, one record.',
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
      caption: 'Three views of the published demo: the registered families screen, the same system on a phone, and a detail of the totals and filters above the table. The data shown is sample data.',
      altWide: 'al-Mudeer demo, registered families screen: an Arabic table listing family records with code, head of household, need category, children and totals.',
      altPhone: 'al-Mudeer demo on a phone: the same system laid out in a single column with the main menu stacked for touch.',
      altDetail: 'A detail of the al-Mudeer registered families screen: the four totals across the top (120 families, 591 individuals, 705 aid payments, 80,437.000 BD in all), the family-number search box and the row of need-category filters.',
      scrollHint: 'Scroll to see more of the screen',
    },

    second: {
      name: 'Smart notary office',
      arabicName: 'مكاتب التوثيق الذكي',
      subtitle: 'A management program for notary offices: the same approach applied to documentation work.',
      body: 'Notary work is record work: parties, an instrument, dates, and an archive that still has to be searchable years later. The program organises that in one place and treats the printed output as part of the system rather than an afterthought.',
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
      { t: 'Restaurant websites', d: 'Menu, branches, opening hours and ordering links. Fast on a phone, easy for the restaurant to keep current.' },
      { t: 'Service business websites', d: 'For clinics, offices, contractors and agencies: what you do, the proof that you do it, and a direct way to reach you.' },
      { t: 'Online stores', d: 'Catalogue, cart and checkout, plus the back office the owner has to live in every day.' },
      { t: 'Mobile applications', d: 'Apps for iOS and Android, built against the same data model as the system behind them.' },
    ],
  },

  approach: {
    title: 'From the real workflow to working software',
    steps: [
      { t: 'We read the work as it is', d: 'Who does what, which paper moves, where the time goes, before anything is designed.' },
      { t: 'We model the records', d: 'Before any screen: what a record is, what it connects to, and who is allowed to see it.' },
      { t: 'We build it to be used', d: 'Screens tested against real cases, and a working version in your hands early enough to change it.' },
      { t: 'We hand it over', d: 'Deployment, training on the actual screens, and a system you can move later without a rewrite.' },
    ],
    note: 'No fixed template. The weight of each step follows the size of the system.',
  },

  contact: {
    title: 'Tell us what the system has to do',
    text: 'Send a short description: who will use it, what it replaces, and what has to come out of it.',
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
