# V_CANCROSA Brand Hub

**Where imagination meets engineering.**

[Otwórz Brand Hub](https://vcancrosa-brand-hub.vulpescancrosa.workers.dev/) — wdrożenie Cloudflare Workers Static Assets. Workers Builds jest połączony z GitHubem; push do `main` automatycznie uruchamia build i wdrożenie.

Samodzielny generator materiałów marki V_CANCROSA. Używa zatwierdzonego
sygnetu i palety miedziano-grafitowo-kremowej.

## Uruchomienie

Otwórz `index.html` w nowoczesnej przeglądarce. Nie potrzeba instalacji,
serwera, kluczy API ani zależności. Można hostować plik statycznie.

## v0.1.0

- 8 formatów: baner YouTube, miniatura, grafika projektu GitHub, baner Discord,
  avatar, znak wodny, plansza końcowa i podpis / AI.
- Podgląd na żywo, eksport SVG i PNG w docelowym rozmiarze.
- Strefa bezpieczna banera YouTube, margines avatara.
- Własne obrazy tła lokalnie (PNG, JPEG, WebP do 15 MB), trzy motywy.
- Obszary Systems / Studio / Worlds / Labs, wersja, status wydania.
- Made by V_Cancrosa, AI-Assisted, AI-Generated.
- Lokalny zapis ustawień poszczególnych formatów; obrazy nie są zapisywane.

Nie publikujemy automatycznie wygenerowanych grafik ani nie przesyłamy
lokalnych obrazów. Rozmiary Discord i GitHub są propozycjami projektowymi;
sprawdź docelowe kadrowanie przed publikacją. Oznaczenia AI należy wybierać
zgodnie z rzeczywistym sposobem powstania materiału.

## Automatyczne wdrożenia (Workers Builds)

Repozytorium jest przygotowane do publikowania wyłącznie statycznego `dist/index.html`
na istniejącym Workerze `vcancrosa-brand-hub`. Nie zmienia domeny ani innych usług.

1. W Cloudflare otwórz istniejącego Workera → Settings → Builds → Connect.
2. Autoryzuj Cloudflare GitHub App dla repozytorium `V-Cancrosa/V_CANCROSA-Brand-Hub`.
3. Ustaw parametry:

| Ustawienie | Wartość |
| --- | --- |
| Production branch | `main` |
| Root directory | `/` |
| Build command | `npm run build` |
| Deploy command | `npm run deploy` |
| Preview branches | Włączone; `npm run build` → `npx cf previews deploy ./dist` |
| API token | Create new token, dedykowany Brand Hub |

Workers Builds instaluje zależności npm i uruchamia powyższe komendy. W repozytorium
nie przechowujemy tokenów. Nie używamy tokenów innych projektów.

Build testowany lokalnie: generuje jedynie `dist/index.html`, identyczny ze źródłem.
Autoryzacja GitHuba i dedykowany token Workers Builds są aktywne. Pierwsze automatyczne wdrożenie jest w trakcie weryfikacji.

Dokumentacja: [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)
oraz [Cloudflare CLI](https://developers.cloudflare.com/cf/projects/).

## Rozwój

- [ ] Testy przeglądarkowe, mobile i eksporty z własnymi obrazami.
- [ ] Biblioteka ikon, dodatkowe warianty miniatur i banerów.
- [ ] Import / eksport presetów JSON.
- [ ] Generator README, changelogów i ekranów startowych Foundry VTT.

Logo i identyfikacja są zasobami marki V_CANCROSA. Nie nadano ogólnej licencji
na ponowne wykorzystanie znaku. Kod i zasoby pozostają w repozytorium twórcy.
