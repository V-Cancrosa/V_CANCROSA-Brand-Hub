# V_CANCROSA Brand Hub

**Where imagination meets engineering.**

[Otwórz Brand Hub](https://vcancrosa-brand-hub.vulpescancrosa.workers.dev/) — wdrożenie Cloudflare Workers Static Assets. Obecnie aktualizowane ręcznie; push do repozytorium sam nie wdraża strony.

Samodzielny generator materiałów marki V_CANCROSA. Używa zatwierdzonego
sygnetu i palety miedziano-grafitowo-kremowej.

## Uruchomienie

Otwórz `index.html` w nowoczesnej przeglądarce. Nie potrzeba instalacji,
serwera, kluczy API ani zależności. Przy hostowaniu statycznym wgraj `index.html`
razem z katalogiem `assets/` (animacja logo).

## v0.2.0

- Zmiany zapisują się same; przełączenie formatu nie kasuje już tekstu ani tła.
- Długie tytuły łamią się na wiersze zamiast kurczyć do nieczytelnego rozmiaru.
- Eksport JPG, rozmiar pliku po eksporcie i ostrzeżenie o limicie (baner YouTube
  6 MB, grafika GitHub 1 MB).
- Obraz tła: przeciąganie na podgląd, kadrowanie, powiększenie, obrót z EXIF.
- Eksport i import ustawień wszystkich formatów (JSON).
- Animacja logo (MP4, wygenerowana w Gemini, oznaczona AI-Generated).
- Miedziany znak wodny, zgodne kolory przy przezroczystym tle, okrągły kadr avatara.
- Na telefonie podgląd zostaje na ekranie podczas edycji.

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

## Rozwój

- [ ] Testy przeglądarkowe, mobile i eksporty z własnymi obrazami.
- [ ] Biblioteka ikon, dodatkowe warianty miniatur i banerów.
- [x] Import / eksport presetów JSON.
- [ ] Generator README, changelogów i ekranów startowych Foundry VTT.

Logo i identyfikacja są zasobami marki V_CANCROSA. Nie nadano ogólnej licencji
na ponowne wykorzystanie znaku. Kod i zasoby pozostają w repozytorium twórcy.
