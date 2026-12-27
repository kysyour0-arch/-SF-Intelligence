# Integracja S&F — etap 0.5.0

## Wynik weryfikacji integracji przeglądarkowej

- Nie znaleziono publicznej, oficjalnej dokumentacji OAuth/SSO ani API Playa Games dla zewnętrznych aplikacji read-only.
- Oficjalny Community Portal udostępnia informacje o postaciach i statystyki, ale jego istnienie nie oznacza, że oferuje autoryzowany interfejs dla zewnętrznych klientów.
- Regulamin SFTools opisuje Endpoint jako lokalną aplikację Unity i zabrania automatyzowania działania samego narzędzia. Nie jest to gotowy, dozwolony mechanizm dla aplikacji webowej.
- Oficjalne zasady Playa Games ostrzegają przed skryptami, przekazywaniem danych logowania skryptom i nieautoryzowanym automatycznym dostępem.
- Wniosek: nie wdrażamy formularza logowania Playa, prywatnych endpointów, przechwytywania cookies/sesji ani automatycznego scrapowania. Do automatycznej synchronizacji potrzebujemy pisemnego potwierdzenia Playa Games lub oficjalnej dokumentacji.
- Przygotowano `PLAYA_API_REQUEST.md` — gotową prośbę do supportu o oficjalne API/OAuth i read-only.

Źródła weryfikacji:
- https://playa-games.helpshift.com/hc/pl/4-shakes-fidget-1653988985/faq/278-exploiting-bugs-cheating-scripting/
- https://playa-games.helpshift.com/hc/pl/4-shakes-fidget-1653988985/faq/260-what-is-the-community-portal/
- https://gutzufusss.github.io/sf-tools/dungeons.html



## SFTools — co potwierdzono

SFTools Dungeon Simulator udostępnia pole do wklejania danych ze schowka. Regulamin narzędzia opisuje także Endpoint (aplikację Unity), który pozwala zalogować się do gry i lokalnie pobierać ograniczone dane własnej postaci, gildii i znajomych. Oficjalne rozszerzenie SFTools deklaruje synchronizowanie narzędzia z postacią podczas gry.

Źródła:
- SFTools Dungeon Simulator: https://sftools.mar21.eu/dungeons.html
- Warunki i opis Endpoint: https://gutzufusss.github.io/sf-tools/dungeons.html
- Rozszerzenie Firefox: https://addons.mozilla.org/en-US/firefox/addon/sftools/
- Rozszerzenie Chrome: https://chromewebstore.google.com/detail/sftools/nfbjinbecipijbnflmalnmbdnfmomjfb

## Co dodano w S&F Intelligence 0.4.0

- Panel **Wklej dane z SFTools** w zakładce Postacie.
- Parser JSON dla pojedynczej postaci i list profili.
- Zachowanie wielu profili i historii lokalnych.
- Importer nie wymaga hasła, tokenu, ciasteczka ani Character ID.

## Ograniczenia, których nie wolno pomijać

- Nie potwierdziliśmy jeszcze rzeczywistego formatu danych kopiowanych ze SFTools. Most importowy jest przygotowany, ale zgodność trzeba sprawdzić na przykładowym, oczyszczonym eksporcie.
- Rozszerzenie SFTools ma licencję All Rights Reserved. Nie kopiujemy jego kodu ani nie odtwarzamy prywatnych endpointów.
- Regulamin strony SFTools zabrania automatyzowania działania narzędzia i wymaga przestrzegania zasad Shakes & Fidget.
- Endpoint SFTools działa lokalnie i ma ograniczony zakres danych. Nie oznacza to zgody na przekazywanie jego sesji do zewnętrznej aplikacji.
- Nie zbieramy haseł, tokenów, ciasteczek sesyjnych ani plików HAR.
- Nie implementujemy automatycznego logowania do Playa ani nieautoryzowanego scrapowania.

## Kolejne kroki

1. Użytkownik może skopiować przykładowe dane w SFTools i wkleić je do panelu importu, albo dostarczyć przykładowy plik po usunięciu danych poufnych.
2. Dopasować mapowanie pól do potwierdzonego formatu danych.
3. Zweryfikować import na kilku postaciach i aktualizację istniejącego profilu.
4. Dopiero po pisemnym potwierdzeniu dozwolonego mechanizmu można projektować automatyczną synchronizację.

## Oficjalny Community Portal Playa Games

https://home.sfgame.net/en/stats/

Nie znaleziono publicznej dokumentacji OAuth/API Playa Games dla zewnętrznych aplikacji. To nie jest dowód, że API nie istnieje — jego dostępność i warunki wymagają potwierdzenia u producenta.


## Endpoint — zweryfikowana instrukcja (grudzień 2026)

Dokumentacja SFTools opisuje Endpoint jako metodę pobierania danych bezpośrednio z serwera gry do SFTools. Według instrukcji:
- Statistics → Files → Import from Game uruchamia import Endpoint.
- Alternatywna ścieżka w innych modułach to Poll saved characters → Endpoint.
- Logowanie i wybór postaci odbywają się na stronie SFTools.
- Dostępne tryby obejmują własną postać, własną postać z wybranymi znajomymi/gildyjnymi, całą gildię, znajomych lub Top 50 HoF.
- Podczas przechwytywania nie należy logować się równocześnie do gry.
- Dokumentacja rozróżnia logowanie SFAccount i logowanie lokalną postacią.

Źródła:
- https://github.com/HafisCZ/sf-tools/wiki/How-to-use-Endpoint
- https://sftools.mar21.eu/stats.html

### Wnioski techniczne dla S&F Intelligence

Kod strony Endpoint (endpoint/index.html) ładuje wewnętrzny moduł WebAssembly i wystawia funkcje logowania, otwierania sesji, przechwytywania i kończenia importu w kontekście strony SFTools. W pliku nie ma udokumentowanego publicznego interfejsu do zewnętrznych aplikacji ani mostu postMessage dla Endpoint. Moduł dodatkowo zabezpiecza token kluczem AES-GCM przechowywanym jako nieeksportowalny klucz w IndexedDB przeglądarki.

Dlatego nie osadzamy formularza logowania SFTools w S&F Intelligence, nie kopiujemy jego modułu i nie próbujemy odczytywać jego tokenu/sesji. Bezpieczny przepływ na teraz to: użytkownik loguje się bezpośrednio na stronie SFTools, wykonuje import Endpoint, następnie eksportuje dostępne dane i ręcznie importuje plik do S&F Intelligence. Format eksportu wymaga testu na niesekretnym przykładzie.


## Adapter S&F Intelligence 0.9.0

Importer został rozszerzony o rozpoznawanie nazw pól niezależnie od wielkości liter, list profili w typowych kontenerach JSON oraz wartości atrybutów opakowanych w `Total`, `Value` lub `Base`. Okno „Wklej dane z SFTools” prezentuje lokalny podgląd rozpoznanego pliku przed importem.

To jest adapter dla struktur JSON o znanym kształcie, a nie potwierdzona integracja bezpośrednia z Endpoint. Nie odczytuje pamięci SFTools, tokenów, cookies ani sesji przeglądarki. Dane ekwipunku będą mapowane dokładniej po sprawdzeniu przykładowego eksportu SFTools pozbawionego danych poufnych.


## Adapter rzeczywistego eksportu SFTools — 0.10.0

Potwierdzono strukturę eksportu z korzeniem `players` i `groups`. Adapter zapisuje lokalnie pola postaci i zachowuje dostępne tablice danych (m.in. `equippedItems`, `backpackItems`, `dungeons`, `achievements`, `resources`, `potions`, `scrapbook`, `dailyTasks`, `deedProgress`). Dane grupy są łączone z profilem na podstawie referencji wyłącznie w pamięci importu. Pola `webshopid`, `identifier` oraz typowe nazwy sekretów/sesji są odfiltrowywane rekurencyjnie przed zapisem.

Nie dekodujemy jeszcze pozycji tablic `save`, `equippedItems`, `backpackItems`, `fidgetItems` i `shakesItems` na konkretne statystyki przedmiotów. Są przechowywane jako dane źródłowe, bez zgadywania semantyki. Poziom i honor nie są wyliczane z nieudokumentowanej tablicy `save`.


## Moduł Analityka gildii — 0.12.0
Panel wykorzystuje dane grupy `groups` z eksportu SFTools: nazwę, ranking, listę nazw członków i opis. Dane członków są łączone z lokalnymi profilami po nazwie postaci. Wartości statystyk są prezentowane tylko wtedy, gdy profil został osobno zaimportowany. Tablice `knights` i inne spakowane pola nie są interpretowane bez potwierdzonej specyfikacji.


## Tabela danych postaci — 0.13.0
Profil prezentuje podstawowe pola w osobnej tabeli oraz wszystkie zachowane właściwości obiektu gracza z eksportu SFTools. Tablice i obiekty można rozwijać w widoku, a wartości skalarne są widoczne bez rozwijania. Sanitizer usuwa pola identyfikacyjne i sesyjne (m.in. identifier, webshopid, tokeny, cookies). Tablica `save` jest zachowywana jako źródłowa; nie przypisujemy jej indeksów do statystyk bez zweryfikowanego schematu.


### 0.14.0 — dekodowanie honoru i założonego ekwipunku
Importer SFTools odczytuje honor, poziom i ranking z zapisu postaci w formacie `saveVersion: 2` oraz mapuje rekordy `equippedItems` na sloty wyposażenia. Nazwy przedmiotów pozostają opisowe, ponieważ pełne nazewnictwo wymaga osobnej bazy lokalizacyjnej gry. Dane nadal są przetwarzane lokalnie.


### 0.15.0 — atrybuty
Dekoder `saveVersion: 2` odczytuje pola według potwierdzonego układu zapisu SFTools. Tabela rozdziela bazę, bonus, kupione i sumę z zapisu; nie szacuje nieodczytanych składników.


### 0.16.0
Planer lochów porównuje parametry i nie prognozuje walk. Optymalizator stosuje wagi wybrane przez użytkownika. Ekonomia oblicza wpisane ręcznie wartości. Eksplorator pokazuje tylko dane obecne w eksporcie. Asystent analizuje lokalną kompletność i nie łączy się z zewnętrznym AI.


## Wersja 0.17.0 — weryfikacja schematu
Kod SFTools potwierdza układ `save`: po polach identyfikatora, blokady, poziomu, XP, honoru i rankingu znajdują się dane wyglądu/rasy, klasa, mount, pancerz, obrażenia, a następnie pięć bazowych atrybutów, pięć bonusów i pięć zakupionych wartości. `ComplexDataType` używa little-endian dla pól short/byte osadzonych w wartościach 32-bitowych. Rekord `equippedItems` ma 19 wartości; sloty to Head, Body, Hand, Feet, Neck, Belt, Ring, Misc, Wpn1 i Wpn2. Dekoder S&F Intelligence odwzorowuje je na polskie sloty UI. Źródła: https://github.com/HafisCZ/sf-tools/blob/gh-pages/src/core/models/player.ts, https://github.com/HafisCZ/sf-tools/blob/gh-pages/src/core/models/item.ts, https://github.com/HafisCZ/sf-tools/blob/gh-pages/src/data/complex-data-type.ts.

## Baza wiedzy SFPoradnik
Wersja 0.17.0 dodaje lokalne, opisowe tabele referencyjne dla zwierząt, lochów, fortecy, kuźni, toalety i ekonomii. Źródła publiczne: https://en.sfporadnik.pl/pets.php, https://en.sfporadnik.pl/dungeons.php, https://en.sfporadnik.pl/fortress.php, https://en.sfporadnik.pl/blacksmith.php, https://en.sfporadnik.pl/tavern.php, https://en.sfporadnik.pl/armory.php, https://en.sfporadnik.pl/magicshop.php. Tabele są materiałem referencyjnym, nie automatycznym feedem i mogą wymagać aktualizacji po zmianach gry.
