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
    supportingHeadline: 'Smarter technology for a connected education environment.',
    description: 'Entity Technologies provides reliable IT infrastructure, security and cloud solutions to schools, academies and multi-academy trusts.',
    primaryCtaLabel: 'Discuss your education project',
    secondaryCtaLabel: 'Explore our education services',
    image: null,
  },
  benefits: {
    items: [
      {
        id: 'secure-learning-environments',
        label: 'Secure learning environments',
        description: 'Controlled site access and CCTV visibility supporting day-to-day campus security.',
        icon: 'shield-check',
      },
      {
        id: 'reliable-connectivity',
        label: 'Reliable connectivity',
        description: 'Consistent wired networks and classroom Wi-Fi built for everyday teaching.',
        icon: 'wifi',
      },
      {
        id: 'scalable-infrastructure',
        label: 'Scalable infrastructure',
        description: 'Practical infrastructure foundations ready to grow across sites and trusts.',
        icon: 'layers',
      },
      {
        id: 'ongoing-technical-support',
        label: 'Ongoing technical support',
        description: 'Dependable maintenance and technical guidance after installation handover.',
        icon: 'life-buoy',
      },
    ],
  },
  introduction: {
    eyebrow: 'EDUCATION TECHNOLOGY',
    heading: 'Technology built around education',
    paragraphs: [
      "We understand the importance of secure, dependable technology across education environments. From individual school improvements to trust-wide infrastructure projects, we deliver solutions designed around your organisation's needs.",
    ],
    bullets: [
      'Dependable technology for everyday teaching and learning.',
      'Secure and connected education environments.',
      'Infrastructure that can grow with organisational needs.',
    ],
    image: null,
    ctaLabel: 'Discuss your education project',
  },
  audiences: {
    eyebrow: 'WHO WE SUPPORT',
    heading: 'Supporting education at every level',
    intro: 'We work with individual schools, academies and trust leadership teams to deliver cohesive, dependable technology.',
    items: [
      {
        id: 'schools',
        title: 'Schools',
        description: 'Reliable IT infrastructure, secure networks and technology solutions that support everyday teaching and learning.',
        image: null,
      },
      {
        id: 'academies',
        title: 'Academies',
        description: 'Modern, scalable technology supporting school operations, safeguarding and digital learning environments.',
        image: null,
      },
      {
        id: 'multi-academy-trusts',
        title: 'Multi-Academy Trusts',
        description: 'Consistent technology solutions across multiple schools, helping trusts improve security, connectivity and infrastructure management.',
        image: null,
      },
      {
        id: 'central-trust-teams',
        title: 'Central Trust Teams',
        description: 'Supporting central operations with cloud technology, secure access, network infrastructure and modern workplace solutions.',
        image: null,
      },
    ],
  },
  services: {
    eyebrow: 'OUR SERVICES',
    heading: 'Our Education Technology Services',
    intro: 'Practical infrastructure, security, cloud and support services delivered by one accountable technical partner.',
    image: null,
    items: [
      {
        id: 'it-infrastructure-upgrades',
        title: 'IT infrastructure and network upgrades',
        description: 'Switching, core cabinets and resilient network upgrades planned around school operations.',
        icon: 'network',
        ctaLabel: 'IT Infrastructure',
      },
      {
        id: 'wifi-design-installation',
        title: 'Wi-Fi design and installation',
        description: 'Consistent wireless coverage designed for classrooms, halls and shared learning areas.',
        icon: 'wifi',
        ctaLabel: 'Wi-Fi solutions',
      },
      {
        id: 'cctv-access-control',
        title: 'CCTV and access control',
        description: 'Door entry, controlled access and site CCTV coverage tailored to school premises.',
        icon: 'shield-check',
        ctaLabel: 'Access Control & CCTV',
      },
      {
        id: 'microsoft-365-cloud-migrations',
        title: 'Microsoft 365 and cloud migrations',
        description: 'Structured Microsoft 365 deployments, SharePoint, email and identity management.',
        icon: 'cloud',
        ctaLabel: 'Cloud Solutions',
      },
      {
        id: 'structured-cabling',
        title: 'Structured cabling',
        description: 'Neatly installed, labelled Cat6/Cat6A data cabling across classrooms and offices.',
        icon: 'cable',
        ctaLabel: 'Structured cabling',
      },
      {
        id: 'infrastructure-modernisation',
        title: 'Infrastructure modernisation',
        description: 'Replacing ageing network hardware and refreshing infrastructure with minimal disruption.',
        icon: 'settings-2',
        ctaLabel: 'Modernisation',
      },
      {
        id: 'ongoing-support',
        title: 'Ongoing maintenance and technical support',
        description: 'Continuing maintenance and practical technical assistance as your requirements evolve.',
        icon: 'life-buoy',
        ctaLabel: 'Discuss support',
      },
    ],
  },
  process: {
    eyebrow: 'HOW WE WORK',
    heading: 'A Technology Partner You Can Rely On',
    intro: 'From initial consultation and design through to installation and ongoing support, Entity Technologies works alongside education organisations to deliver dependable technology solutions.',
    stages: [
      {
        id: 'consultation',
        number: '01',
        title: 'Consultation',
        description: "Understand the organisation's technology needs, priorities and existing infrastructure.",
      },
      {
        id: 'design',
        number: '02',
        title: 'Design',
        description: 'Develop a suitable technology solution around the education environment.',
      },
      {
        id: 'installation',
        number: '03',
        title: 'Installation',
        description: 'Deliver and configure the agreed infrastructure and technology.',
      },
      {
        id: 'ongoing-support',
        number: '04',
        title: 'Ongoing support',
        description: "Support the organisation's continuing technology requirements.",
      },
    ],
  },
  cta: {
    eyebrow: 'START A CONVERSATION',
    heading: "Let's build a smarter, safer and more connected learning environment together.",
    description: "Speak to our team about your school, academy or multi-academy trust's technology requirements.",
    primaryCtaLabel: 'Discuss your education project',
    secondaryCtaLabel: 'Contact our team',
    image: null,
  },
};
