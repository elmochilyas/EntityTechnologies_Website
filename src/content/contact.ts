import {
  capabilitySlugSchema,
  enquiryTypeSchema,
  serviceSlugSchema,
  type CapabilitySlug,
  type EnquiryType,
  type ServiceSlug,
} from './schemas/contracts';
import type { PublishedOffer } from '../server/db/types';

export interface CapabilityOptionMeta {
  id: CapabilitySlug;
  label: string;
  service: ServiceSlug;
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
  capability: CapabilityOptionMeta | null;
  offer: PublishedOffer | null;
  notice: string | null;
}

export function resolveContactContext(searchParams: URLSearchParams, offers: PublishedOffer[]): ContactContext {
  const serviceResult = serviceSlugSchema.safeParse(searchParams.get('service'));
  const explicitService = serviceResult.success ? serviceResult.data : null;

  const typeResult = enquiryTypeSchema.safeParse(searchParams.get('type'));
  const type = typeResult.success ? typeResult.data : null;

  const capabilityResult = capabilitySlugSchema.safeParse(searchParams.get('capability'));
  const requestedCapability = capabilityResult.success ? CAPABILITY_CATALOG[capabilityResult.data] : null;

  const requestedOffer = searchParams.get('offer');
  const offer = requestedOffer ? offers.find((candidate) => candidate.slug === requestedOffer) ?? null : null;

  if (offer && explicitService && offer.category !== explicitService) {
    return {
      services: [explicitService],
      type,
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
    capability,
    offer,
    notice: requestedOffer && !offer ? 'That offer is no longer available. You can still tell us what you need.' : null,
  };
}
