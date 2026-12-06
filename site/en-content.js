/* SABY English content. Every visible string lives here.
 * Integrity rules for this file:
 *   - No clients, testimonials, logos, user counts, revenue, years, awards,
 *     benchmarks, prices or delivery promises.
 *   - The only product claims about المدير الذكي are ones visible in the
 *     published demo at https://almudeer-demo.vercel.app (module list).
 *   - The notary program is described at category level only.
 *   - *word* marks a phrase rendered in the brand accent.
 */
window.SABY_CONTENT = window.SABY_CONTENT || {};
window.SABY_CONTENT.en = {
  lang: 'en',
  dir: 'ltr',
  meta: {
    title: 'SABY: systems, websites, stores and mobile apps',
    desc: 'SABY builds digital products for businesses and institutions: management systems, websites, online stores and mobile applications, in Arabic and English.',
  },
  nav: {
    label: 'Main navigation',
    links: [
      { href: '#work', text: 'Work' },
      { href: '#build', text: 'Capabilities' },
      { href: '#approach', text: 'Approach' },
      { href: '#contact', text: 'Contact' },
    ],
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
    title: 'We build the systems businesses run on',
    lead: 'SABY designs and builds management systems, websites, online stores and mobile apps. Arabic-first interfaces, delivered as working software, not a prototype.',
    primary: 'Start a project',
    secondary: 'See the work',
    proofLabel: 'Published project',
    proofName: 'al-Mudeer, charity association management',
    proofCaption: 'Screenshot of the published demo. Sample data.',
    proofLink: 'Open the demo',
    proofAlt: 'The registered families screen of the al-Mudeer demo: an Arabic data table of family records with need category, number of children, number of aid payments and totals, above a row of filters.',
  },

  company: {
    title: 'Software built around how the work actually runs',
    body: [
      'We build the whole product: the interface people use, the data model underneath it, and the documents and reports that come out of it.',
      'The work runs from management systems that replace spreadsheets and paper files, to the public sites and stores a business sells through.',
    ],
    tracks: [
      { t: 'Management systems', d: 'Internal systems for records, operations, finance and reporting.' },
      { t: 'Websites', d: 'Public sites that explain the business and open a direct line to it.' },
      { t: 'Online stores', d: 'Catalogue, cart and checkout, with a back office the owner can run alone.' },
      { t: 'Mobile applications', d: 'Phone apps built together with the system standing behind them.' },
    ],
  },

  work: {
    title: 'What we have built, and what we build',
    lead: 'A published project you can open right now, a program for notary offices, and the four kinds of work we take on.',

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
