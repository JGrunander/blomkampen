// Maps country/city words (in all languages) to ISO country codes for flag display
// and provides coordinates for map display

interface CountryInfo {
  code: string;
  lat: number;
  lng: number;
  zoom: number;
}

const countryData: Record<string, CountryInfo> = {
  // Skandinavien / Scandinavia / Скандинавија
  "SE": { code: "SE", lat: 62.0, lng: 15.0, zoom: 4 },
  "NO": { code: "NO", lat: 62.0, lng: 10.0, zoom: 4 },
  "DK": { code: "DK", lat: 56.0, lng: 10.0, zoom: 6 },
  "FI": { code: "FI", lat: 64.0, lng: 26.0, zoom: 4 },
  "IS": { code: "IS", lat: 65.0, lng: -18.0, zoom: 5 },
  // Europa
  "FR": { code: "FR", lat: 46.6, lng: 2.3, zoom: 5 },
  "ES": { code: "ES", lat: 40.0, lng: -3.7, zoom: 5 },
  "IT": { code: "IT", lat: 42.5, lng: 12.5, zoom: 5 },
  "DE": { code: "DE", lat: 51.2, lng: 10.4, zoom: 5 },
  "GB": { code: "GB", lat: 54.0, lng: -2.0, zoom: 5 },
  // Asien
  "CN": { code: "CN", lat: 35.0, lng: 105.0, zoom: 3 },
  "JP": { code: "JP", lat: 36.2, lng: 138.3, zoom: 4 },
  "IN": { code: "IN", lat: 22.0, lng: 79.0, zoom: 4 },
  "TH": { code: "TH", lat: 15.9, lng: 101.0, zoom: 5 },
  "TR": { code: "TR", lat: 39.0, lng: 35.2, zoom: 5 },
  // Afrika
  "EG": { code: "EG", lat: 26.8, lng: 30.8, zoom: 5 },
  "KE": { code: "KE", lat: 0.0, lng: 38.0, zoom: 5 },
  "ZA": { code: "ZA", lat: -30.6, lng: 25.0, zoom: 5 },
  "MA": { code: "MA", lat: 32.0, lng: -6.0, zoom: 5 },
  // Nordamerika
  "US": { code: "US", lat: 39.8, lng: -98.6, zoom: 3 },
  "CA": { code: "CA", lat: 56.1, lng: -106.3, zoom: 3 },
  "MX": { code: "MX", lat: 23.6, lng: -102.6, zoom: 4 },
  "CU": { code: "CU", lat: 21.5, lng: -79.0, zoom: 6 },
  // Sydamerika
  "BR": { code: "BR", lat: -14.2, lng: -51.9, zoom: 3 },
  "AR": { code: "AR", lat: -38.4, lng: -63.6, zoom: 3 },
  "CL": { code: "CL", lat: -35.7, lng: -71.5, zoom: 4 },
  "PE": { code: "PE", lat: -9.2, lng: -75.0, zoom: 5 },
  // Oceanien
  "AU": { code: "AU", lat: -25.3, lng: 133.8, zoom: 3 },
  "NZ": { code: "NZ", lat: -40.9, lng: 174.9, zoom: 4 },
};

const wordToCountryCode: Record<string, string> = {
  // Skandinavien / Scandinavia / Скандинавија
  "SVERIGE": "SE", "SWEDEN": "SE", "ШВЕДСКА": "SE",
  "NORGE": "NO", "NORWAY": "NO", "НОРВЕШКА": "NO",
  "DANMARK": "DK", "DENMARK": "DK", "ДАНСКА": "DK",
  "FINLAND": "FI", "ФИНСКА": "FI",
  "ISLAND": "IS", "ICELAND": "IS", "ИСЛАНД": "IS",
  // Capitals
  "STOCKHOLM": "SE", "СТОКХОЛМ": "SE",
  "OSLO": "NO", "ОСЛО": "NO",
  "KÖPENHAMN": "DK", "COPENHAGEN": "DK", "КОПЕНХАГЕН": "DK",
  "HELSINGFORS": "FI", "HELSINKI": "FI", "ХЕЛСИНКИ": "FI",
  "REYKJAVIK": "IS", "РЕЈКЈАВИК": "IS",

  // Europa / Europe / Европа
  "FRANKRIKE": "FR", "FRANCE": "FR", "ФРАНЦУСКА": "FR",
  "SPANIEN": "ES", "SPAIN": "ES", "ШПАНИЈА": "ES",
  "ITALIEN": "IT", "ITALY": "IT", "ИТАЛИЈА": "IT",
  "TYSKLAND": "DE", "GERMANY": "DE", "НЕМАЧКА": "DE",
  "ENGLAND": "GB", "ЕНГЛЕСКА": "GB",

  // Asien / Asia / Азија
  "KINA": "CN", "CHINA": "CN", "КИНА": "CN",
  "JAPAN": "JP", "ЈАПАН": "JP",
  "INDIEN": "IN", "INDIA": "IN", "ИНДИЈА": "IN",
  "THAILAND": "TH", "ТАЈЛАНД": "TH",
  "TURKIET": "TR", "TURKEY": "TR", "ТУРСКА": "TR",

  // Afrika / Africa / Африка
  "EGYPTEN": "EG", "EGYPT": "EG", "ЕГИПАТ": "EG",
  "KENYA": "KE", "КЕНИЈА": "KE",
  "SYDAFRIKA": "ZA", "SOUTH AFRICA": "ZA", "ЈУЖНА АФРИКА": "ZA",
  "MAROCKO": "MA", "MOROCCO": "MA", "МАРОКО": "MA",

  // Nordamerika / North America / Северна Америка
  "USA": "US", "САД": "US",
  "KANADA": "CA", "CANADA": "CA", "КАНАДА": "CA",
  "MEXIKO": "MX", "MEXICO": "MX", "МЕКСИКО": "MX",
  "KUBA": "CU", "CUBA": "CU", "КУБА": "CU",

  // Sydamerika / South America / Јужна Америка
  "BRASILIEN": "BR", "BRAZIL": "BR", "БРАЗИЛ": "BR",
  "ARGENTINA": "AR", "АРГЕНТИНА": "AR",
  "CHILE": "CL", "ЧИЛЕ": "CL",
  "PERU": "PE", "ПЕРУ": "PE",

  // Oceanien / Oceania / Океанија
  "AUSTRALIEN": "AU", "AUSTRALIA": "AU", "АУСТРАЛИЈА": "AU",
  "NYA ZEELAND": "NZ", "NEW ZEALAND": "NZ", "НОВИ ЗЕЛАНД": "NZ",
};

export const isCountryCategory = (category: string): boolean => {
  return category.startsWith("🌍");
};

export const getCountryCode = (word: string): string | null => {
  return wordToCountryCode[word.toUpperCase()] || null;
};

// Custom map images (imported assets) — keyed by country code
const customMapImages: Record<string, string> = {};

export const setCustomMapImage = (countryCode: string, imageUrl: string) => {
  customMapImages[countryCode] = imageUrl;
};

export const getCustomMapImage = (countryCode: string): string | null => {
  return customMapImages[countryCode] || null;
};

export const getCountryMapUrl = (countryCode: string): string | null => {
  const data = countryData[countryCode];
  if (!data) return null;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${data.lng - 15 / data.zoom},${data.lat - 10 / data.zoom},${data.lng + 15 / data.zoom},${data.lat + 10 / data.zoom}&layer=mapnik&marker=${data.lat},${data.lng}`;
};

export const getCountryCoords = (countryCode: string): { lat: number; lng: number; zoom: number } | null => {
  const data = countryData[countryCode];
  if (!data) return null;
  return { lat: data.lat, lng: data.lng, zoom: data.zoom };
};
