import { serviceSlugSchema, enquiryTypeSchema, type EnquiryType, type ServiceSlug } from './schemas/contracts';
import type { PublishedOffer } from '../server/db/types';

export interface ContactContext {
  services: ServiceSlug[];
  type: EnquiryType | null;
  offer: PublishedOffer | null;
  notice: string | null;
}

export function resolveContactContext(searchParams: URLSearchParams, offers: PublishedOffer[]): ContactContext {
  const service = serviceSlugSchema.safeParse(searchParams.get('service')).success ? serviceSlugSchema.parse(searchParams.get('service')) : null;
  const type = enquiryTypeSchema.safeParse(searchParams.get('type')).success ? enquiryTypeSchema.parse(searchParams.get('type')) : null;
  const requestedOffer = searchParams.get('offer');
  const offer = requestedOffer ? offers.find((candidate) => candidate.slug === requestedOffer) ?? null : null;

  if (offer && service && offer.category !== service) {
    return { services: [service], type, offer: null, notice: 'The selected offer does not belong to this service and was not attached.' };
  }

  return {
    services: [service ?? offer?.category].filter((value): value is ServiceSlug => Boolean(value)),
    type,
    offer,
    notice: requestedOffer && !offer ? 'That offer is no longer available. You can still tell us what you need.' : null,
  };
}
