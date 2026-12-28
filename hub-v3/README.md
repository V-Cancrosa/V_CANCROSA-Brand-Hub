# HUB v0.3 — agregator / staging

Ta wersja jest izolowana w `hub-v3/`; nie zmienia produkcyjnego statycznego HUB-u ani istniejącego procesu Cloudflare Builds. Nie jest gotowa do zbierania danych osobowych przed konfiguracją ochrony i testami wdrożeniowymi.

## Funkcje
- Publiczny HUB: mikroprofile sześciu furson, odnogi projektów, zapytania artystyczne i biznesowe.
- Prywatne centrum właściciela: istniejący Composition Studio ładowany wyłącznie po weryfikacji JWT Cloudflare Access; budżet PLN, oferty i zapytania biznesowe.
- Oferty: stała lub orientacyjna, maks. 120%; kurs zapisany w rekordzie; kursy obce ustawiane ręcznie i wygasające po 7 dniach. Oferty ponad aktualnie dostępny budżet odrzucane bez ujawniania limitu; równoległe akceptacje są sprawdzane atomowo w SQL. Oczekujące oferty nie rezerwują budżetu; zaakceptowane i ukończone rezerwują pułap z miesiąca oferty. Na razie akceptacja wyłącznie w tym samym miesiącu.
- Prywatny link artysty zawiera 256-bitowy losowy token we fragmencie URL; w bazie przechowywany hash. Token nie jest wysyłany w ścieżce ani do serwisów zewnętrznych. Dostęp do własnej sprawy, wiadomości, opcjonalne etapy i zatwierdzenie rozpiski przez właściciela. Statusy etapów i ręczne notatki płatnicze w historii. Nie wykonuje płatności.
- Brak automatycznej wysyłki linku e-mailem, uploadu załączników, odzyskiwania/odwołania linków, automatycznego NBP, zwolnienia rezerwacji i rozliczania przeniesionych ofert; te funkcje wymagają kolejnego etapu. Link artysty jest wyświetlany po zgłoszeniu, a e-mail nie jest jeszcze weryfikowany. Brak automatycznych powiadomień. Status etapów to log zdarzeń, nie rozliczenia finansowe.

## Wdrożenie (kolejność)
1. Stwórz oddzielną instancję Worker i D1 dla stagingu. Skopiuj wrangler.example.toml jako wrangler.toml i wstaw identyfikator dedykowanej bazy. `npm install`, `npm run build`, `npm test`, zastosuj migrację przez Wrangler (najpierw lokalnie). Nie używaj baz innych aplikacji.
2. Ustaw dedykowaną trasę hosta staging, następnie Access Self-hosted z ścieżką prywatnego katalogu (losowy slug min. 20 znaków), wraz z podścieżkami. Polityka wyłącznie uzgodnionych adresów e-mail, OTP. Konfiguracja adresów wyłącznie w Cloudflare, nie w repozytorium. Ustaw sekrety/zmienne `PRIVATE_PATH`, `ACCESS_ISSUER` (https://TEAM.cloudflareaccess.com), `ACCESS_AUD` i `OWNER_EMAILS` (CSV). Kod dodatkowo weryfikuje podpis JWT, odbiorcę, wystawcę, czas i allowlistę. Nie używać publicznych preview ani publicznego folderu assets.
3. Ustaw `TURNSTILE_SITE_KEY` i `TURNSTILE_SECRET`, powiąż z hostem. Bez konfiguracji formularze nie przyjmują zgłoszeń. Budżet domyślnie zamknięty. Ustaw politykę retencji/usuwania danych i informację o przetwarzaniu przed startem zbierania danych; test ograniczania ruchu i testy abuse.
4. Sprawdź na rzeczywistym Cloudflare: publiczna strona, brak dostępu bez JWT lub przy błędnej tożsamości, OTP na dozwolonych kontach, brak alternatywnej ścieżki do studia, Turnstile, link artysty tylko do własnej sprawy, atomowość budżetu, logi, dostęp mobilny. Testy lokalne nie zastępują tej kontroli.
5. Dopiero po zatwierdzeniu przenieś ruch z obecnego workera i zmień konfigurację automatycznych buildów na Worker z backendem; wyłącz stare publiczne wejście do studia. Dotychczasowy HUB jest nadal publiczny do czasu migracji. Nie commituj sekretów ani rzeczywistych adresów e-mail, linków spraw czy budżetów.

Domena i nadawczy e-mail wymagają odrębnej decyzji i weryfikacji domeny. Nie kupowano domeny ani usług.
