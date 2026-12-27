# Integracja S&F — etap 0.4.0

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
