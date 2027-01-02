import {
  capabilitySlugSchema,
  educationOrganisationTypeSchema,
  enquirySectorSchema,
  enquiryTypeSchema,
  serviceSlugSchema,
  type CapabilitySlug,
  type EducationOrganisationType,
  type EnquirySector,
  type EnquiryType,
  type ServiceSlug,
} from './schemas/contracts';
import type { PublishedOffer } from '../server/db/types';

export interface CapabilityOptionMeta {
  id: CapabilitySlug;
  label: string;
  service: ServiceSlug;
}

export const EDUCATION_ORGANISATION_TYPES: Record<EducationOrganisationType, string> = {
  school: 'School',
  academy: 'Academy',
  'multi-academy-trust': 'Multi-Academy Trust',
  'central-trust-team': 'Central Trust Team',
  'other-education': 'Other education organisation',
};

export const EDUCATION_ORGANISATION_OPTIONS: ReadonlyArray<{ value: EducationOrganisationType; label: string }> = [
  { value: 'school', label: EDUCATION_ORGANISATION_TYPES.school },
  { value: 'academy', label: EDUCATION_ORGANISATION_TYPES.academy },
  { value: 'multi-academy-trust', label: EDUCATION_ORGANISATION_TYPES['multi-academy-trust'] },
  { value: 'central-trust-team', label: EDUCATION_ORGANISATION_TYPES['central-trust-team'] },
  { value: 'other-education', label: EDUCATION_ORGANISATION_TYPES['other-education'] },
];

export function getOrganisationTypeLabel(value: string | null | undefined): string | null {
  if (!value) return null;
  return EDUCATION_ORGANISATION_TYPES[value as EducationOrganisationType] ?? null;
}

export const CAPABILITY_CATALOG: Record<CapabilitySlug, CapabilityOptionMeta> = {
  'door-entry-systems': { id: 'door-entry-systems', label: 'Door entry systems', service: 'access-control' },
  'magnetic-locks': { id: 'magnetic-locks', label: 'Magnetic locks', service: 'access-control' },
  'access-cards-and-fobs': { id: 'access-cards-and-fobs', label: 'Access cards and fobs', service: 'access-control' },
  'readers-and-controllers': { id: 'readers-and-controllers', label: 'Readers and controllers', service: 'access-control' },
  'wireless-door-handles': { id: 'wireless-door-handles', label: 'Wireless door handles', service: 'access-control' },
  'entry-panels-and-monitors': { id: 'entry-panels-and-monitors', label: 'Entry panels and monitors', service: 'access-control' },
  'microsoft-365': { id: 'microsoft-365', label: 'Microsoft 365', service: 'cloud-solutions' },
  'cloud-migrations': { id: 'cloud-migrations', label: 'Cloud migrations', service: 'cloud-solutions' },
  'business-email': { id: 'business-email', label: 'Business email', service: 'cloud-solutions' },
  sharepoint: { id: 'sharepoint', label: 'SharePoint', service: 'cloud-solutions' },
  'identity-management': { id: 'identity-management', label: 'Identity management', service: 'cloud-solutions' },
  'cloud-support': { id: 'cloud-support', label: 'Cloud support', service: 'cloud-solutions' },
  networking: { id: 'networking', label: 'Networking', service: 'it-infrastructure' },
  wifi: { id: 'wifi', label: 'Business Wi-Fi', service: 'it-infrastructure' },
  'structured-cabling': { id: 'structured-cabling', label: 'Structured cabling', service: 'it-infrastructure' },
  'interactive-screens': { id: 'interactive-screens', label: 'Interactive screens', service: 'it-infrastructure' },
  cctv: { id: 'cctv', label: 'CCTV installation', service: 'access-control' },
};

export interface ContactContext {
  services: ServiceSlug[];
  type: EnquiryType | null;
  sector: EnquirySector | null;
  organisationType: EducationOrganisationType | null;
  capability: CapabilityOptionMeta | null;
  offer: PublishedOffer | null;
  notice: string | null;
}

export function resolveContactContext(searchParams: URLSearchParams, offers: PublishedOffer[]): ContactContext {
  const rawService = searchParams.get('service');
  const serviceResult = serviceSlugSchema.safeParse(rawService);
  const explicitService = serviceResult.success ? serviceResult.data : null;

  const typeResult = enquiryTypeSchema.safeParse(searchParams.get('type'));
  const type = typeResult.success ? typeResult.data : null;

  const sectorResult = enquirySectorSchema.safeParse(searchParams.get('sector'));
  const sector = sectorResult.success ? sectorResult.data : (rawService === 'education' ? 'education' : null);

  const orgTypeResult = educationOrganisationTypeSchema.safeParse(searchParams.get('organisationType'));
  const organisationType = sector === 'education' && orgTypeResult.success ? orgTypeResult.data : null;

  const capabilityResult = capabilitySlugSchema.safeParse(searchParams.get('capability'));
  const requestedCapability = capabilityResult.success ? CAPABILITY_CATALOG[capabilityResult.data] : null;

  const requestedOffer = searchParams.get('offer');
  const offer = requestedOffer ? offers.find((candidate) => candidate.slug === requestedOffer) ?? null : null;

  if (offer && explicitService && offer.category !== explicitService) {
    return {
      services: [explicitService],
      type,
      sector,
      organisationType,
      capability: requestedCapability && requestedCapability.service === explicitService ? requestedCapability : null,
      offer: null,
      notice: 'The selected offer does not belong to this service and was not attached.',
    };
  }

  const resolvedService = explicitService ?? offer?.category ?? requestedCapability?.service ?? null;
  const capability =
    requestedCapability && (!resolvedService || requestedCapability.service === resolvedService)
      ? requestedCapability
      : null;

  return {
    services: resolvedService ? [resolvedService] : [],
    type,
    sector,
    organisationType,
    capability,
    offer,
    notice: requestedOffer && !offer ? 'That offer is no longer available. You can still tell us what you need.' : null,
  };
}
