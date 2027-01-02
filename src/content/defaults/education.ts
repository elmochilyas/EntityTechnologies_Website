import type { EducationPageContent, SeoMetadata } from '../schemas/contracts';

export const EDUCATION_SEO_DEFAULT: SeoMetadata = {
  title: 'IT Solutions for Schools & Academies | Entity Technologies',
  description: 'IT infrastructure, Wi-Fi, CCTV, access control and cloud solutions for schools, academies and multi-academy trusts across the UK.',
  indexable: true,
};

export const EDUCATION_TARGET_KEYWORD = 'it solutions for schools uk';

export const EDUCATION_SECONDARY_KEYWORDS: readonly string[] = [
  'school it infrastructure',
  'academy it solutions',
  'multi-academy trust it',
  'school wifi installation',
  'school cctv and access control',
  'microsoft 365 for education',
  'structured cabling for schools',
];

export const EDUCATION_PAGE_DEFAULT: EducationPageContent = {
  hero: {
    breadcrumbLabel: 'Education',
    eyebrow: 'EDUCATION',
    heading: 'Supporting Schools, Academies and Multi-Academy Trusts',
    supportingHeadline: 'Smarter technology for connected learning.',
    description: 'Reliable IT infrastructure, security and cloud solutions built for education.',
    primaryCtaLabel: 'Discuss your education project',
    secondaryCtaLabel: 'Explore our services',
    image: null,
  },
  benefits: {
    items: [
      {
        id: 'secure-learning-environments',
        label: 'Secure learning environments',
        description: 'Controlled access and campus CCTV.',
        icon: 'shield-check',
      },
      {
        id: 'reliable-connectivity',
        label: 'Reliable connectivity',
        description: 'Dependable wired networks and classroom Wi-Fi.',
        icon: 'wifi',
      },
      {
        id: 'scalable-infrastructure',
        label: 'Scalable infrastructure',
        description: 'Built to grow across sites and trusts.',
        icon: 'layers',
      },
      {
        id: 'ongoing-technical-support',
        label: 'Ongoing technical support',
        description: 'Practical maintenance after handover.',
        icon: 'life-buoy',
      },
    ],
  },
  introduction: {
    eyebrow: 'EDUCATION TECHNOLOGY',
    heading: 'Technology built around education',
    paragraphs: [
      'From single-school upgrades to trust-wide rollouts, we deliver secure, dependable technology built around your premises.',
    ],
    bullets: [
      'Dependable technology for everyday teaching.',
      'Secure, connected learning environments.',
      'Scalable infrastructure as needs grow.',
    ],
    image: null,
    ctaLabel: 'Discuss your education project',
  },
  audiences: {
    eyebrow: 'WHO WE SUPPORT',
    heading: 'Supporting education at every level',
    intro: 'Practical technology tailored to every stage of education.',
    items: [
      {
        id: 'schools',
        title: 'Schools',
        description: 'Reliable networks, Wi-Fi and classroom technology for everyday teaching.',
        image: null,
      },
      {
        id: 'academies',
        title: 'Academies',
        description: 'Scalable infrastructure supporting daily operations, security and digital learning.',
        image: null,
      },
      {
        id: 'multi-academy-trusts',
        title: 'Multi-Academy Trusts',
        description: 'Consistent security, connectivity and infrastructure management across every school.',
        image: null,
      },
      {
        id: 'central-trust-teams',
        title: 'Central Trust Teams',
        description: 'Cloud technology, secure access and networks for central operations.',
        image: null,
      },
    ],
  },
  services: {
    eyebrow: 'OUR SERVICES',
    heading: 'Our Education Technology Services',
    intro: 'Core infrastructure, security, cloud and support from one technical partner.',
    image: null,
    items: [
      {
        id: 'it-infrastructure-upgrades',
        title: 'IT infrastructure and network upgrades',
        description: 'Switching, cabinets and resilient upgrades.',
        icon: 'network',
        ctaLabel: 'IT Infrastructure',
      },
      {
        id: 'wifi-design-installation',
        title: 'Wi-Fi design and installation',
        description: 'Reliable coverage for classrooms and halls.',
        icon: 'wifi',
        ctaLabel: 'Wi-Fi solutions',
      },
      {
        id: 'cctv-access-control',
        title: 'CCTV and access control',
        description: 'Door entry, controlled access and site CCTV.',
        icon: 'shield-check',
        ctaLabel: 'Access Control & CCTV',
      },
      {
        id: 'microsoft-365-cloud-migrations',
        title: 'Microsoft 365 and cloud migrations',
        description: 'Microsoft 365, SharePoint, email and identity.',
        icon: 'cloud',
        ctaLabel: 'Cloud Solutions',
      },
      {
        id: 'structured-cabling',
        title: 'Structured cabling',
        description: 'Structured Cat6 and Cat6A data cabling.',
        icon: 'cable',
        ctaLabel: 'Structured cabling',
      },
      {
        id: 'infrastructure-modernisation',
        title: 'Infrastructure modernisation',
        description: 'Refreshing ageing hardware with minimal disruption.',
        icon: 'settings-2',
        ctaLabel: 'Modernisation',
      },
      {
        id: 'ongoing-support',
        title: 'Ongoing maintenance and technical support',
        description: 'Continuing technical support after installation.',
        icon: 'life-buoy',
        ctaLabel: 'Discuss support',
      },
    ],
  },
  process: {
    eyebrow: 'HOW WE WORK',
    heading: 'A Technology Partner You Can Rely On',
    intro: 'Clear delivery from initial consultation through to ongoing support.',
    stages: [
      {
        id: 'consultation',
        number: '01',
        title: 'Consultation',
        description: 'Review your priorities, sites and existing infrastructure.',
      },
      {
        id: 'design',
        number: '02',
        title: 'Design',
        description: 'Specify a practical solution around your environment.',
      },
      {
        id: 'installation',
        number: '03',
        title: 'Installation',
        description: 'Install and configure systems with minimal disruption.',
      },
      {
        id: 'ongoing-support',
        number: '04',
        title: 'Ongoing support',
        description: 'Maintain and support your systems as needs evolve.',
      },
    ],
  },
  cta: {
    eyebrow: 'START A CONVERSATION',
    heading: "Let's build a smarter, safer and more connected learning environment together.",
    description: 'Speak to our team about your school, academy or trust technology requirements.',
    primaryCtaLabel: 'Discuss your education project',
    secondaryCtaLabel: 'Contact our team',
    image: null,
  },
};
