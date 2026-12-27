# S&F Intelligence — Character System 0.3.0

Responsywna aplikacja PWA do analizy postaci w Shakes & Fidget.

## Co zawiera fundament
- Interfejs Dark z akcentami złota.
- Lokalna lista wielu postaci z rozbudowanymi profilami i historią importów.
- Import pojedynczych i wielu profili JSON oraz eksport profili.
- Podstawowa porównywarka dwóch przedmiotów.
- Manifest PWA i service worker.
- Odnośnik do oficjalnego Community Portal; aplikacja nie zbiera haseł, Character ID ani ciasteczek sesyjnych.

## Granice integracji
Aplikacja nie implementuje logowania do gry ani automatycznego scrapowania. Pełna synchronizacja wymaga oficjalnej, udokumentowanej i zatwierdzonej metody integracji od Playa Games. Nie należy zbierać hasła S&F.

## GitHub Pages
1. Otwórz Settings → Pages.
2. Wybierz Deploy from a branch.
3. Ustaw branch `main` i folder `/(root)`.
4. Zapisz ustawienia i poczekaj na publikację.

## Import JSON
Importer obsługuje wstępnie obiekt `character` lub `player`, albo dane na najwyższym poziomie: `name`, `level`, `world`, `class`, `honor`, `attributes`. Rzeczywisty format eksportu S&F wymaga osobnego potwierdzenia.

Szczegóły integracji i status oficjalnego API: [INTEGRATION.md](INTEGRATION.md).
