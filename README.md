# Bortom korgen

Ett svenskt idle-spel om discgolf, gjort för telefonen. Du börjar på första hålet på Uddetorp och tar dig till Ale Vita i Vintergatans mitt.

**Spela:** https://kellzorking.github.io/bortom-korgen/

Lägg spelet på hemskärmen så öppnas det som en app och fungerar utan nät. Spelet visar hur.

## Så hänger det ihop

Vanlig HTML, CSS och JavaScript utan byggsteg och utan beroenden. Allt sparas på spelarens egen telefon, och på nätet för den som loggar in.

| Fil | Innehåll |
|---|---|
| `index.html` | Sidan |
| `logic.js`, `ui.js`, `scene.js` | Idle-spelet: räkning, menyer och banan |
| `kast.js`, `runda.js`, `banvy.js`, `terrang.js` | Rundorna: discens flykt, spelet och hålen i bild |
| `banor.js`, `rek.js`, `varlden.js` | Världstourens banor |
| `proffs.js` | Mötena med proffsen mellan hålen på Världstouren |
| `resan.js` | Framstegen i själva kastspelet: korten, målen, resan över banorna, klubbhuset, säsongens avslutning och besöken |
| `himlen.js` | Stjärnhimlen: trädet man köper för stjärnstoft, prövningarna, stjärnfallen och autopiloten |
| `vagar.js`, `vagar.css` | Vägskälet: valet mellan tre världar, minnena och världarnas utseende |
| `bygge.js` | Den egna banan: sidan, byggrutan, signaturhålen och koden man delar |
| `vecka.js` | Veckans bana: veckans arton hål, formatet som kasten sparas i, kortet under Tävla och att spela med kompisarna |
| `nyar.js` | Nyårsrutan med fyrverkeri, och nyårsdiscen som man får med ett kodord |
| `rivaler.js`, `turnering.js`, `liga.js`, `snack.js`, `puttkung.js`, `faltet.js`, `kampen.js` | Motståndarna och tävlingarna |
| `webb.js`, `webb.css`, `app.webmanifest`, `sw.js` | Det som gör sidan till en app |
| `konto.js`, `moln/firestore.rules` | Inloggning och sparning på nätet med Firebase, och reglerna som skyddar spelen |
| `f/` | Typsnitten Figtree och Lilita One, SIL Open Font License |

## Ändra spelet

1. Ändra i filerna.
2. Kör `python3 verktyg/uppdatera.py`. Då får filerna nya kontrollsummor och `sw.js` skapas om. Utan det steget får spelarna inte den nya versionen.
3. Kör `node verktyg/prov.js`. Det kräver Playwright. Har du ändrat i `konto.js` eller reglerna kör du också `node verktyg/prov-konto.js`, som behöver Firebases lokala testserver.
4. Skicka upp till `main`.

Nycklarna i sparningen och ordningen i listorna får inte ändras, för då tappar spelarna sina framsteg. Lägg till nytt sist.

## Kontot

Spelaren loggar in med e-post och lösenord, som Firebase tar hand om. Databasen innehåller bara spelet: `nu`, en kopia per veckodag och `innan`, spelet som senast fick ge plats åt ett annat. Reglerna i `moln/firestore.rules` klistras in i Firebase under Firestore, Rules. Nyckeln i `konto.js` pekar ut projektet och är inte hemlig. Är den tom finns ingen inloggning i spelet.

## Topplistan

Den som har konto kan gå med på topplistan under Tävla, Gänget. Då läggs en rad i `topplista/<konto>`: samma kort som man annars skickar i en chatt (se `vanner.js`) och rekorden på Världstouren. Raden skrivs när resultaten ändras, och listan hämtas när man öppnar den, när spelet öppnas och en gång i kvarten. Vännerna ligger i sparningen som `vkort` och `vnat`. Bara de som själva är med kan läsa listan, och var och en ändrar bara sin egen rad. Lämnar man listan eller tar bort kontot raderas raden.

## Veckans bana

Varje måndag får alla samma arton hål och samma vind, och packar fem av veckans tio lånediscar. Caddien har inga förslag här, så att alla inte kastar likadant. De tre första rundorna räknas och den bästa gäller. Den som har spelat syns för vännerna på topplistan, och de kan spela med den rundan: vännens riktiga kast spelas upp i samma ordning som på riktigt, längst från korgen först. Man kan också bara titta på en väns runda.

- `Vecka` i `vecka.js` är reglerna och formatet, `Veckan` är det man ser. Vecka 1 började måndagen den 28 december 2026.
- Ett kast sparas som var det slutade och hur det kastades. `Kast.igen` räknar fram en flykt som landar där. Hela rundan blir omkring tvåhundra tecken och ligger sist i fältet `vt` på topplistan som `v:<kod>`. Fältet rymmer 399 tecken, och äldre versioner hoppar över koden.
- Vecka 1 hade nio hål, fem discar som alla delade och formatet version 1. Från vecka 2 är det arton hål och version 2. Hålen ritas av `Egen.rita`, alltså banbyggets delar, med längder och bredder från `rita18`.
- Listorna med platser, frön och discar i `vecka.js` får bara fyllas på i slutet, och `rita18` och `Egen.rita` får inte ändras för veckor som har börjat. Ändras något annat byter den pågående veckan hål, och då går vännernas rundor inte att läsa.
- Veckan i sparningen ligger i `vecka`, vännernas koder i `vv` och ens eget resultat förra veckan i `vecka.f`. Vinnaren räknas fram ur vännernas koder och bär kronan i en vecka.
- Det finns ingen server som kontrollerar resultaten. Koden har en kontrollsumma och korten måste stämma med kasten, men den skyddar mot fel och inte mot fusk.

## Mötena med proffsen

På fyra av Världstourens banor kan man träffa ett proffs på väg till nästa hål: Anthony Barela på Maple Hill, Niklas Anttila på Krokhol, Ricky Wysocki på Brewster Ridge och Eveliina Salonen på Ale Vita. Första rundan på banan händer det alltid, sedan ungefär var fjärde, och högst en gång per runda. Det händer bara i vanliga rundor, inte i ligan, miniturneringen eller utmaningar.

Vad som händer bokförs i `logic.js` under Mötena med proffsen. Vad de säger och hur det ser ut finns i `proffs.js`. Rundans möte ligger i `R.pro` och försvinner med rundan. Det som är kvar för alltid ligger i `s.pro`. Discen som Niklas tar ligger hela tiden kvar i sparningen och räknas bara bort medan rundan pågår. Kraften från Anthony, discen från Ricky och de lugna händerna från Eveliina får man en enda gång.

Fler samtal läggs till i `PRAT` och `IGEN`. Proffsen finns på riktigt men mötena är påhittade, så skämten ska vara snälla.

## Fältkampen

`kampen.js` är nio kast på öppna fältet där varje kast är en ny uppgift. `Kamp` är reglerna utan grafik, `KampRit` ritar sakerna på fältet och `Kampen` är det man ser.

- En uppgift är ett fält som `Kast` räknar på precis som en bana, plus `doma(r)` som ger poängen och `han(s, f)` som kastar åt motståndaren. Nya uppgifter läggs till i `SORT`.
- Dagens kamp får sina tal av datumet, så uppgifterna och motståndarens kast är lika för alla. Bara längdkastet beror på hur långt man själv når. Ändras ordningen eller talen i `SORT` blir den pågående dagens kamp en annan, så lägg hellre till än flytta om.
- Poängen skrivs in när discen lämnar handen. Då går ett dåligt kast inte att pausa bort.
- Sparas i `fkn`, `fkb`, `fkt`, `fkw` och `fkd`, och speglas i `seen.fk` så att det överlever en äldre version.

## Versionen på Claude

Spelet finns också som sida på Claude. Där används samma filer, men mappen `claude/` ersätter `index.html`, `webb.js` och `webb.css`. `flytt.js` visar spelarna vägen till appen.

## Namn

Banor, spelare på proffstouren, discar, tillverkare och butiker i spelet finns på riktigt, men spelet hör inte ihop med någon av dem.

## Korten, målen och världarna

Reglerna står i `logic.js` under `STIL`, `KORT` och `REGEL`, och allt man ser av dem i `resan.js`.

`REGEL` är reglerna i världarna, och platsen i listan är världen de börjar i, räknat från noll. Vad varje regel gör står där den räknas, sök på `varld(s) >=` och `s.side >=`. Priserna i världarna räknas ut i `dyrt`. Ändras något där, räkna på många världar i rad: blir det bara lite för dyrt tar det stopp längre fram, och blir det lite för billigt går allt på några sekunder. Därför ger stoft mer stoft från värld 19, och hålet kommer närmare för varje timme från värld 7. Det håller tempot jämnt av sig självt.

## Vägskälet

Från det andra hoppet väljer man en av tre världar. Det finns sju sorter (`SORT` i `logic.js`), och varje sort har ett eget sätt att få nivåer i kastkraft: fynd, perfekta kast i rad, birdies i Tävla, tålamod, rea, säsonger eller ett lopp mot någon i gänget. Hoppet kräver lika mycket kastkraft som förut, men nivåerna man köper är `SKIFT` nivåer dyrare, så det går fortast på världens eget sätt. Man får högst `VTAK` nivåer av världen.

En klarad värld ger ett minne: samma sätt fungerar lite grann i alla andra världar. Minnet har tre steg, efter en, tre och sex klarade världar av sorten (`MINNEN`). Allt sparas i `s.vg`. Lägg nya sorter sist och byt aldrig ett id.

## Den egna banan

Man bygger arton hål under Tävla, Banan. `Egen` i `banor.js` gör ett hål av sex tal: längd, form, två delar, ett frö och finslipningen. Samma tal ger alltid samma hål, så en hel bana ryms i en kort kod som börjar med `BB-`. Ändras `Egen.rita` ändras alltså allas banor. Lägg nya delar och signaturhål sist.

Reglerna (material, byggtider, betyg, greenfee) står i `logic.js` under Din egen bana och sparas i `s.eg`. Rundorna använder samma spel som Världstouren med `vt: 'egen'`, och bär med sig banan i `eb`, så att ett bygge som blir klart inte ändrar något mitt i en runda.

## Stjärnhimlen

Stjärnstoft får man för hopp, säsonger som avslutas när mätaren är full, stjärnfall och prövningar. Allt går genom `stoft()` i `logic.js`. Trädet står där under Stjärnhimlen: `MITT` är de sex första och Polstjärnan, `GRENAR` är de fyra grenarna och `LANK` är strecken mellan stjärnorna. En stjärna går att köpa när en granne är tänd. `mot` betyder att man bara kan ha en av två. Nivåerna sparas i `s.dusts` och resten i `s.him`, så byt aldrig ett id. Prövningarna står under `PROV`. Det man ser finns i `himlen.js`.

Prövningarna (`PROV`) har fem nivåer och spelas alltid i den första världen, utan pokaler och klubbhus, så att de är lika svåra var man än är. Bara stjärnorna avgör hur långt man kommer. Efter en prövning, klar eller avbruten, börjar en ny säsong.

- **Korten.** Varje bana från Lundsbrunn och framåt ger ett kort den säsongen. Man väljer ett av tre: Kastaren (`a`), Klubbchefen (`l`) eller Skattletaren (`s`). Valen ligger i `s.takt` och börjar om med säsongen. Tre respektive sex kort av samma sort ger ett påslag (`fokus`).
- **Mästarkort.** När säsongen tar slut ger varje kort en poäng till sin sort (`s.stil`). Gränserna i `MAST` gör korten eviga, rad för rad.
- **Reglerna i världarna** läggs på varandra: den som är i värld fyra har kvar reglerna från två och tre.
- **Målen** räknas ut i `malen(s)` på tre håll: nu, säsongen och längre fram. Raden under banans mätare visar det som är närmast.
- **Besök.** Den man har mött i Tävla kan dyka upp i stället för ett fynd. Vad var och en gör står i `GAST`.
- **Sparningen.** `s.seen.tk` är en kopia av valen och poängen. Den finns för att en äldre utgåva av spelet kastar nycklar den inte känner till.
