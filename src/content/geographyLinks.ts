import type {ContentEntry} from './validation';

/** Resolve stable concepts, never translated spellings or list positions. */
export function geographyEntityForEntry(entry: Pick<ContentEntry,'conceptId'|'geoEntityId'>): string | undefined {
  if (entry.geoEntityId) return entry.geoEntityId;
  const match = /^geo\.(country|capital)\.([A-Z]{2})$/.exec(entry.conceptId);
  if (match) return `${match[1]}:${match[2]}`;
  if (entry.conceptId === 'geo.city.ZA.capetown') return 'city:ZA:capetown';
  if (entry.conceptId === 'geo.city.ZA.bloemfontein') return 'city:ZA:bloemfontein';
  return undefined;
}
