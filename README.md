# Bortom korgen

Ett svenskt idle-spel om discgolf, gjort för telefonen. Du börjar på första hålet på Uddetorp och tar dig till Ale Vita i Vintergatans mitt.

**Spela:** https://kellzorking.github.io/bortom-korgen/

Lägg spelet på hemskärmen så öppnas det som en app och fungerar utan nät. Spelet visar hur.

## Så hänger det ihop

Vanlig HTML, CSS och JavaScript utan byggsteg och utan beroenden. Allt sparas i spelarens egen webbläsare.

| Fil | Innehåll |
|---|---|
| `index.html` | Sidan |
| `logic.js`, `ui.js`, `scene.js` | Idle-spelet: räkning, menyer och banan |
| `kast.js`, `runda.js`, `banvy.js`, `terrang.js` | Rundorna: discens flykt, spelet och hålen i bild |
| `banor.js`, `rek.js`, `varlden.js` | Världstourens banor |
| `rivaler.js`, `turnering.js`, `liga.js`, `snack.js`, `puttkung.js`, `faltet.js` | Motståndarna och tävlingarna |
| `webb.js`, `webb.css`, `app.webmanifest`, `sw.js` | Det som gör sidan till en app |
| `f/` | Typsnitten Figtree och Lilita One, SIL Open Font License |

## Ändra spelet

1. Ändra i filerna.
2. Kör `python3 verktyg/uppdatera.py`. Då får filerna nya kontrollsummor och `sw.js` skapas om. Utan det steget får spelarna inte den nya versionen.
3. Kör `node verktyg/prov.js`. Det kräver Playwright.
4. Skicka upp till `main`.

Nycklarna i sparningen och ordningen i listorna får inte ändras, för då tappar spelarna sina framsteg. Lägg till nytt sist.

## Versionen på Claude

Spelet finns också som sida på Claude. Där används samma filer, men mappen `claude/` ersätter `index.html`, `webb.js` och `webb.css`. `flytt.js` visar spelarna vägen till appen.

## Namn

Banor, discar, tillverkare och butiker i spelet finns på riktigt, men spelet hör inte ihop med någon av dem.
