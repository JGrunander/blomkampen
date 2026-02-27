// Maps country/city words (in all languages) to ISO country codes for flag display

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
