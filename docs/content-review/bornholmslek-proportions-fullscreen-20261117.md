# Bornholmslek – proportioner och helskärm

Användarbeställd layoutändring: svarsdelen är 85 % av sin tidigare tillgängliga bredd. Bildrutors minhöjd och största bildmått samt räkneknappar minskas cirka 15 %. Spelblomma och fråga förstoras 10 %. Mellanrum hålls samman. Alla nya CSS-regler är avgränsade till data-game-mode=sound; större ändringar kräver dessutom data-screen-layout=large. Mobilens övningsproportioner bevaras. Rubrikblommans knapp och SVG får samma mått, och lärarbokstaven centreras över gula mitten.

Helskärm återaktiverar automatisk anpassning för Bornholmslek vid in- och utgång, inklusive standard/WebKit/MS-händelser, utan att montera om övningen eller skriva över manuellt sparade skalvärden. Ljudprofilen kan minska till 80 % när höjden kräver det. Ordprofilens tidigare gränser och manuella helskärmszoom är bevarade. Ovanligt långt innehåll förblir rullbart vid läsbarhetsgränsen.

Verifiering: 36 riktade tester i fyra filer godkända: skärmmätning/helskärm, konkret återställning till auto efter manuell zoom, bevarad klappräkning, vanlig manuell zoom oförändrad, befintlig Nytt ord-ångra och nybörjartangentbord. App-TypeScript godkänd separat; produktionsbygge och innehållsvalidering godkända. Första parallella typkontrollen dödades av miljön och kördes därför om separat med godkänt resultat.

Visuell förhandsvisning 1363×936: ljudövningens nya proportioner och centrerad lärarbokstav granskade; svarsdelen ryms inom bildytan. Klappa stavelser kunde öppnas i menyn. Därefter fick browserkontrollen timeouts under fortsatt klick/helskärmsprov. Ingen faktisk helskärms-/iPad-/mobilbrowseracceptans påstås; dessa flöden täcks här av kod-/komponenttester. Cloudflare kontrolleras separat efter commit. Menyombyggnad är enbart ett förslag och ingår inte.
