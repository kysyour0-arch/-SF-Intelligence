# S&F Intelligence — Character System 0.17.0

Responsywna aplikacja PWA do analizy postaci w Shakes & Fidget.

## Co zawiera fundament
- Interfejs Dark z akcentami złota.
- Lokalna lista wielu postaci z rozbudowanymi profilami i historią importów.
- Import pojedynczych i wielu profili JSON.
- Nowy ręczny panel wklejania danych JSON oraz obsługa list postaci (most importowy przygotowany do testu z danymi SFTools).
- Eksport profili do jednego pliku JSON.
- Podstawowa porównywarka dwóch przedmiotów.
- Manifest PWA i service worker.
- Odnośnik do oficjalnego Community Portal.

## Import SFTools — ważne
W zakładce **Postacie** pojawił się przycisk **Wklej dane z SFTools**. Przyjmuje JSON skopiowany ze źródła danych. Format eksportu SFTools nie został jeszcze potwierdzony na rzeczywistym przykładzie, dlatego nie deklarujemy pełnej zgodności, dopóki nie przejdzie testu z przykładowym, oczyszczonym plikiem.

Nie wklejaj haseł, tokenów, ciasteczek sesyjnych ani plików HAR. Import odbywa się lokalnie w przeglądarce.

## Granice integracji
Oficjalne rozszerzenie SFTools deklaruje synchronizację danych podczas gry, ale nie jest to publiczne API Playa Games. Nie kopiujemy ani nie automatyzujemy kodu SFTools. Własne logowanie do gry i automatyczna synchronizacja wymagają zatwierdzonego sposobu integracji.

## GitHub Pages
1. Otwórz Settings → Pages.
2. Wybierz Deploy from a branch.
3. Ustaw branch `main` i folder `/(root)`.
4. Zapisz ustawienia i poczekaj na publikację.

Szczegóły: [INTEGRATION.md](INTEGRATION.md).\n\n## Oficjalna integracja Playa Games\nW repozytorium znajduje się gotowa prośba o udostępnienie oficjalnego API/OAuth z zakresem read-only: [PLAYA_API_REQUEST.md](PLAYA_API_REQUEST.md). Do czasu uzyskania zgody nie prosimy o dane logowania i nie wykonujemy automatycznego logowania.


## Wersja 0.6.0 — zarządzanie profilami
- Edycja nazwy, świata, klasy, gildii, poziomu, honoru, rankingu i pięciu podstawowych atrybutów.
- Każdy zapis edycji dodaje punkt do historii postaci.
- Wyszukiwanie postaci po nazwie, świecie, klasie i gildii.
- Zmiany pozostają lokalne w przeglądarce; eksport JSON pozwala wykonać kopię zapasową.


## Wersja 0.7.0 — ekwipunek i przedmioty
- Lokalna baza przedmiotów z miejscem wyposażenia i wpisywanymi statystykami.
- Osobny ekwipunek dla każdej postaci: przypinanie i zdejmowanie przedmiotów.
- Historia zmian wyposażenia w profilu postaci.
- Porównywarka surowych statystyk dwóch przedmiotów.
- Dane przedmiotów i ekwipunku pozostają lokalne; nie są automatycznie synchronizowane między urządzeniami.


## Wersja 0.8.0 — widoczny numer wersji
- Numer wersji jest widoczny w stopce oraz w dolnej części bocznego panelu.
- Zmieniono identyfikator cache PWA, aby wymusić pobranie nowych plików po aktualizacji.


## Wersja 0.8.0 — dopasowanie do telefonów
- Poprawiono responsywny układ na wąskich ekranach, nawigację i przyciski.
- Zwiększono czytelność tekstów i pól formularzy bez wymuszania oddalania strony.
- Ograniczono poziome przepełnianie układu.


## Wersja 0.8.0 — instrukcja Endpoint SFTools
- Dodano do ekranu głównego przewodnik po oficjalnie opisanym przepływie Endpoint: SFTools Statistics → Files → Import from Game → Endpoint.
- Logowanie odbywa się wyłącznie na stronie SFTools; S&F Intelligence nie zbiera haseł, tokenów ani ciasteczek.
- Endpoint ogranicza zakres pobierania do własnej postaci oraz określonych postaci powiązanych.
- Nie ma jeszcze potwierdzonego bezpośredniego API/mostu z Endpoint do S&F Intelligence. Po pobraniu należy użyć dostępnego eksportu pliku i przetestować import.


## Wersja 0.9.0 — adapter importu SFTools
- Rozszerzono rozpoznawanie pojedynczych profili i list w kontenerach `characters`, `profiles`, `players`, `SimulatorPlayers` oraz `data`.
- Dodano obsługę nazw pól bez względu na wielkość liter, m.in. `Name`, `Class`, `Level`, `World`, `Items` oraz identyfikatorów postaci.
- Atrybuty mogą być odczytywane z obiektów zawierających wartości `Total`, `Value` lub `Base`.
- Okno importu pokazuje lokalny podgląd rozpoznanego JSON przed zapisaniem profili.
- Import nie wysyła danych do serwera i nie odczytuje sesji Endpoint. Dokładne mapowanie ekwipunku wymaga próbki rzeczywistego eksportu bez danych poufnych.


## Wersja 0.11.1 — rzeczywisty eksport SFTools
- Dodano rozpoznawanie formatu `{"players":[...],"groups":[...]}`.
- Import obejmuje postać, świat, identyfikator klasy, gildie, lochy, osiągnięcia, zasoby, mikstury, album, zadania, postęp i surowe tablice ekwipunku.
- Dane zapisują się lokalnie; pola identyfikacyjne, `webshopid` i dane sesyjne są odfiltrowywane.
- Spakowane tablice przedmiotów są zachowywane w oryginalnej postaci — ich dekodowanie wymaga wiarygodnej specyfikacji.


## Wersja 0.11.0 — oprawa fantasy RPG
- Odświeżono interfejs w kierunku kreskówkowego fantasy RPG: kamienne panele, złote detale, dekoracyjne obramowania i nowa paleta.
- Dodano autorską ilustrację wektorową w nagłówku oraz tablicę przygód z kartami nawigacyjnymi.
- Ujednolicono wygląd na urządzeniach mobilnych i desktopie; bez zewnętrznych grafik/licencjonowanych assetów.


## Wersja 0.11.1 — grafiki i ikony z otwartą licencją
- Dodano cztery ikony fantasy (smocza głowa, skrzyżowane miecze, zamek, tarcza) z kolekcji Game-icons.net.
- Ikony są udostępniane na licencji CC BY 3.0; autorzy i źródło są wymienieni w `ASSET-CREDITS.md`.
- Nie są to grafiki z Shakes & Fidget. Oryginalne zasoby Playa Games pozostają zarezerwowane do czasu uzyskania zgody lub udostępnienia ich na licencji zezwalającej na takie użycie.


## Wersja 0.14.0 — analityka gildii
- Dodano panel składu gildii oparty na sekcji `groups` z eksportu SFTools.
- Pokazywany jest ranking gildii, liczba członków, lista nazw i liczba profili członków dostępnych lokalnie.
- Dla zaimportowanych profili prezentowane są poziom, honor, ranking, klasa i świat.
- Dodano wyszukiwanie członków i tabelę porównawczą profili.
- Nieznane dane członków pozostają oznaczone jako brak profilu; aplikacja nie uzupełnia statystyk na podstawie domysłów.
- Wszystkie dane pozostają lokalne w przeglądarce.


## Wersja 0.14.0 — tabela danych postaci
- Karta postaci pokazuje podstawowe informacje i pełną tabelę pól zachowanych z eksportu SFTools.
- Tablice i obiekty (m.in. save, status, ekwipunek, lochy, osiągnięcia, zadania, zasoby i postęp) można rozwijać w widoku.
- Importer zachowuje cały obiekt postaci po odfiltrowaniu pól identyfikacyjnych i sesyjnych.
- Atrybuty są prezentowane jako liczby tylko wtedy, gdy eksport dostarcza je w rozpoznawalnych polach. Tablica save pozostaje źródłowa do czasu potwierdzenia jej schematu.


### 0.15.0 — tabela atrybutów
Dodano dekoder zapisu SFTools `saveVersion: 2` zgodny ze strukturą ComplexDataType: odczyt poziomu, honoru, rankingu, pancerza oraz pięciu atrybutów (baza, bonus i kupione). Nieznane składniki pozostają oznaczone jako brak danych.


### 0.16.0
Dodano planer porównania parametrów lochów, ranking przedmiotów według wag, kalkulator ROI i lokalny dziennik zasobów, eksplorator danych zwierząt/fortecy/podziemi/rajdów/albumu/osiągnięć/historii/zadań oraz lokalnego asystenta kompletności profilu.


## Wersja 0.17.0 — baza mechanik gry i dekoder przedmiotów
- Zweryfikowano układ `saveVersion: 2` na podstawie implementacji `PlayerModel` i `ComplexDataType` w SFTools: poziom, honor, ranking oraz pola bazowe, bonusowe i kupione dla pięciu atrybutów.
- Poprawiono dekodowanie 19-polowych rekordów `equippedItems`: kolejność slotów, typy atrybutów, klejnoty, ulepszenia, poziom przedmiotu i runy. Nazwy przedmiotów nadal są opisowe, jeśli brak lokalnej nazwy.
- Dodano lokalne karty bazy wiedzy: zwierzęta, lochy, forteca, podziemia, kuźnia, toaleta i ekonomia. Dane oparto na publicznych tabelach SFPoradnik; nie są one automatycznie synchronizowane z serwerem gry.
- Suma atrybutu z zapisu obejmuje bazę, bonus i zakupione punkty; nie jest przedstawiana jako pełna wartość końcowa z miksturami, zwierzętami, ekwipunkiem i klejnotami.
- Źródła: https://en.sfporadnik.pl/pets.php, /dungeons.php, /fortress.php, /blacksmith.php, /tavern.php, /armory.php, /magicshop.php oraz kod SFTools: https://github.com/HafisCZ/sf-tools/blob/gh-pages/src/core/models/player.ts i item.ts.
