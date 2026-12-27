# Przebudowa S&F Intelligence — SFTools jako rdzeń

## Cel
S&F Intelligence ma stać się jedną aplikacją, a nie osobną nakładką z drugim menu i osadzonym w niej SFTools. SFTools jest bazą funkcjonalną i wizualną; nasze funkcje mają być włączane do jego nawigacji, widoków i modelu danych.

## Zasady migracji
1. **Nie kasujemy działających funkcji ani danych.** Dotychczasowy interfejs pozostaje dostępny podczas migracji. Usuwamy go dopiero po przeniesieniu i sprawdzeniu odpowiedników.
2. **Jedna nawigacja.** Główne menu i układ pochodzą z SFTools. Nie utrzymujemy drugiego menu z osobnym symulatorem lochów, przedmiotami i analizatorami, jeśli te funkcje są już w silniku.
3. **Jedno źródło danych postaci.** Wprowadzamy adaptery dla importu/eksportu SFTools oraz istniejącego lokalnego magazynu S&F Intelligence. Migracja danych w przeglądarce musi być bezstratna i odwracalna.
4. **Nasze moduły jako natywne widoki.** Postacie, rozszerzona analiza, własne porównania, lokalna baza i asystent będą dostępne z menu SFTools i korzystać ze wspólnych komponentów/stylów.
5. **Bez iframe w wersji docelowej.** Strony SFTools mają być kompilowane jako jedna aplikacja z dodatkowymi trasami/widokami. Do czasu ukończenia migracji obecny iframe pozostaje bezpiecznym trybem przejściowym.
6. **Zachowujemy autorstwo i licencje.** Kod SFTools pozostaje oznaczony jako upstream, z przypiętą rewizją, wymaganymi plikami licencji i informacjami o autorze. Nasze zmiany są wyraźnie oddzielone.
7. **Bez niezatwierdzonego logowania do gry.** Nie przechowujemy haseł, tokenów, cookies ani nie obchodzimy zabezpieczeń. Korzystamy z oficjalnych i udokumentowanych przepływów.

## Stan obecny — punkt wyjścia
- Główna aplikacja S&F Intelligence: pliki główne index.html, app.js, style.css oraz magazyny LocalStorage sf_intelligence_characters_v2 i sf_intelligence_items_v1.
- SFTools jest przypięty jako submodule vendor/sf-tools. Wdrożona kopia statyczna znajduje się w sftools/.
- Widok „Pełny silnik SFTools” ładuje sftools/index.html w iframe i posiada mosty przekazywania profili do wybranych symulatorów.
- Osobne widoki hosta częściowo dublują narzędzia dostępne w SFTools. To one będą stopniowo wygaszane, a nie dane i unikalne funkcje.
- Upstream ma własne komponenty, modele, magazyn, entrypointy i moduły integracji statystyk. Przed zmianami trzeba wykorzystać istniejące mechanizmy, zamiast tworzyć drugi równoległy system.

## Etapy wdrożenia

### Etap 1 — inwentaryzacja i zabezpieczenie
- Spisać wszystkie widoki hosta, ich dane wejściowe, magazyny lokalne i zależności.
- Spisać widoki SFTools i wskazać duplikaty oraz unikalne funkcje.
- Przygotować testy/fixture z oczyszczonymi danymi przykładowej postaci.
- Zachować kopię eksportu danych i nie zmieniać kluczy LocalStorage bez migratora.

### Etap 2 — wspólny rdzeń danych
- Zdefiniować typ profilu S&F Intelligence rozszerzający, a nie uszkadzający format SFTools.
- Dodać adapter odczytu istniejącego LocalStorage i adapter eksportu/importu.
- Wykonać migrację idempotentną: wielokrotne uruchomienie nie duplikuje postaci ani historii.
- Zweryfikować ekwipunek, atrybuty, gildie i surowe pola eksportu.

### Etap 3 — natywne moduły S&F Intelligence
- Przenieść selektor wielu postaci i kronikę do natywnej nawigacji silnika.
- Dodać własne widoki analityczne jako moduły SFTools, bez zewnętrznego iframe.
- Wykorzystać komponenty i style SFTools, zachowując polską lokalizację i responsywność.
- Podłączyć mosty symulatorów do wspólnego modelu profilu po walidacji schematów.

### Etap 4 — uproszczenie aplikacji
- Ustawić SFTools jako główny ekran i jedyną nawigację.
- Usunąć z głównego menu duplikaty dopiero po sprawdzeniu ich odpowiedników.
- Zachować unikalne funkcje S&F Intelligence jako natywne pozycje menu.
- Zostawić automatyczny test builda i publikacji Pages.

### Etap 5 — testy regresji i publikacja
- Test na telefonie i komputerze.
- Test importu wielu profili, odświeżenia, eksportu i ponownego importu.
- Testy wszystkich tras SFTools, w tym symulatora lochów.
- Publikacja dopiero po przejściu testów; stary interfejs pozostaje w historii Git jako możliwość powrotu.

## Kryteria zakończenia
- Jedna spójna nawigacja i jeden główny interfejs.
- Brak iframe w docelowej wersji.
- Wszystkie wcześniejsze dane i unikalne funkcje są zachowane.
- Moduły SFTools i nasze moduły współdzielą model postaci.
- Build, testy i GitHub Pages kończą się sukcesem.
- Atrybucja i wymagane pliki upstream pozostają w repozytorium.

## Zasada publikacji
Prace prowadzone są na gałęzi refactor/sftools-as-core. Nie zmieniamy działającej wersji main do czasu przejścia testów i świadomego scalenia gotowego etapu.

## Status prac — 27.12.2026

- [x] Utworzono osobną gałąź refaktoryzacji; `main` i opublikowana aplikacja pozostały nietknięte.
- [x] Zinwentaryzowano widoki hosta i entrypointy SFTools.
- [x] Dodano adapter dostępu do profili v1/v2 i podłączono go przed `app.js`.
- [x] Zapis profili jest weryfikowany odczytem zwrotnym; klucz legacy v1 pozostaje zachowany.
- [x] Zbadano kontrakt `RawPlayer` i konstruktor `PlayerModel`; opis znajduje się w `integration/SFTOOLS-PLAYER-MODEL.md`.
- [ ] Uruchomić testy przeglądarkowe adaptera na prawdziwym profilu i na fixture bez danych prywatnych.
- [ ] Udostępnić rozwijane źródła Vue/TypeScript SFTools (fork lub kontrolowany vendor) z zachowaniem atrybucji.
- [ ] Zaimplementować i przetestować adapter `RawPlayer → PlayerModel` w tej samej kompilacji.
- [ ] Przenieść nawigację i unikalne moduły S&F Intelligence do interfejsu SFTools.

Uwaga: gałąź robocza nie jest publikowana przez GitHub Pages. Zmiany nie wpływają na aktualnie działającą wersję aplikacji.
