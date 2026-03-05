import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ReactCountryFlag from "react-country-flag";
import germanyMap from "@/assets/maps/germany.png";
import swedenMap from "@/assets/maps/sweden.png";

const customMaps: Record<string, string> = {
  DE: germanyMap,
  SE: swedenMap,
};

const countries = [
  // Skandinavien
  { name: "Sverige", code: "SE", lat: 62.0, lng: 15.0, zoom: 4 },
  { name: "Norge", code: "NO", lat: 62.0, lng: 10.0, zoom: 4 },
  { name: "Danmark", code: "DK", lat: 56.0, lng: 10.0, zoom: 6 },
  { name: "Finland", code: "FI", lat: 64.0, lng: 26.0, zoom: 4 },
  { name: "Island", code: "IS", lat: 65.0, lng: -18.0, zoom: 5 },
  // Europa
  { name: "Frankrike", code: "FR", lat: 46.6, lng: 2.3, zoom: 5 },
  { name: "Spanien", code: "ES", lat: 40.0, lng: -3.7, zoom: 5 },
  { name: "Italien", code: "IT", lat: 42.5, lng: 12.5, zoom: 5 },
  { name: "Tyskland", code: "DE", lat: 51.2, lng: 10.4, zoom: 5 },
  { name: "England", code: "GB", lat: 54.0, lng: -2.0, zoom: 5 },
  // Asien
  { name: "Kina", code: "CN", lat: 35.0, lng: 105.0, zoom: 3 },
  { name: "Japan", code: "JP", lat: 36.2, lng: 138.3, zoom: 4 },
  { name: "Indien", code: "IN", lat: 22.0, lng: 79.0, zoom: 4 },
  { name: "Thailand", code: "TH", lat: 15.9, lng: 101.0, zoom: 5 },
  { name: "Turkiet", code: "TR", lat: 39.0, lng: 35.2, zoom: 5 },
  // Afrika
  { name: "Egypten", code: "EG", lat: 26.8, lng: 30.8, zoom: 5 },
  { name: "Kenya", code: "KE", lat: 0.0, lng: 38.0, zoom: 5 },
  { name: "Sydafrika", code: "ZA", lat: -30.6, lng: 25.0, zoom: 5 },
  { name: "Marocko", code: "MA", lat: 32.0, lng: -6.0, zoom: 5 },
  // Nordamerika
  { name: "USA", code: "US", lat: 39.8, lng: -98.6, zoom: 3 },
  { name: "Kanada", code: "CA", lat: 56.1, lng: -106.3, zoom: 3 },
  { name: "Mexiko", code: "MX", lat: 23.6, lng: -102.6, zoom: 4 },
  { name: "Kuba", code: "CU", lat: 21.5, lng: -79.0, zoom: 6 },
  // Sydamerika
  { name: "Brasilien", code: "BR", lat: -14.2, lng: -51.9, zoom: 3 },
  { name: "Argentina", code: "AR", lat: -38.4, lng: -63.6, zoom: 3 },
  { name: "Chile", code: "CL", lat: -35.7, lng: -71.5, zoom: 4 },
  { name: "Peru", code: "PE", lat: -9.2, lng: -75.0, zoom: 5 },
  // Oceanien
  { name: "Australien", code: "AU", lat: -25.3, lng: 133.8, zoom: 3 },
  { name: "Nya Zeeland", code: "NZ", lat: -40.9, lng: 174.9, zoom: 4 },
];

const sections = [
  { title: "🇸🇪 Skandinavien", countries: countries.slice(0, 5) },
  { title: "🇪🇺 Europa", countries: countries.slice(5, 10) },
  { title: "🌏 Asien", countries: countries.slice(10, 15) },
  { title: "🌍 Afrika", countries: countries.slice(15, 19) },
  { title: "🌎 Nordamerika", countries: countries.slice(19, 23) },
  { title: "🌎 Sydamerika", countries: countries.slice(23, 27) },
  { title: "🌏 Oceanien", countries: countries.slice(27) },
];

const getMapUrl = (c: typeof countries[0]) => {
  const d = c.zoom;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${c.lng - 15 / d},${c.lat - 10 / d},${c.lng + 15 / d},${c.lat + 10 / d}&layer=mapnik&marker=${c.lat},${c.lng}`;
};

const Lander = () => {
  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-5xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Tillbaka till spelet
        </Link>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-2">
          🌍 Länder – Flaggor & Kartor
        </h1>
        <p className="text-muted-foreground mb-10">
          Alla länder som finns i Blomkampen med tillhörande flaggor och kartor.
        </p>

        {sections.map((section) => (
          <section key={section.title} className="mb-14">
            <h2 className="text-2xl font-bold text-foreground mb-6 border-b border-border pb-2">
              {section.title}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {section.countries.map((country) => (
                <div
                  key={country.code}
                  className="flex flex-col items-center bg-card rounded-xl border border-border p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3 mb-3 w-full">
                    <ReactCountryFlag
                      countryCode={country.code}
                      svg
                      style={{ width: "2.5em", height: "2.5em" }}
                      title={country.name}
                    />
                    <span className="text-lg font-bold text-foreground">{country.name}</span>
                    <span className="text-xs text-muted-foreground ml-auto">{country.code}</span>
                  </div>
                  <div className="w-full rounded-lg overflow-hidden border border-border">
                    {customMaps[country.code] ? (
                      <img
                        src={customMaps[country.code]}
                        alt={`Karta ${country.name}`}
                        className="w-full h-36 object-cover"
                      />
                    ) : (
                      <iframe
                        src={getMapUrl(country)}
                        title={`Karta ${country.name}`}
                        className="w-full h-36 pointer-events-none"
                        loading="lazy"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default Lander;
