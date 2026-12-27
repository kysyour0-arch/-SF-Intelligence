# Warstwa integracji S&F Intelligence

## Profile — pierwszy adapter

Plik `profile-store.js` jest niezależną warstwą dostępu do istniejących profili. Jest ładowany przed `app.js` i udostępnia `window.SFIntelligenceProfileStore`.

API:
- `loadCharacters(createId)` — odczytuje v2; gdy nie ma poprawnej tablicy v2, odczytuje v1 i uzupełnia brakujące pola w pamięci.
- `saveCharacters(characters)` — zapisuje wyłącznie do istniejącego klucza v2 i sprawdza wynik zapisu.
- `inspect()` — zwraca liczbę i poprawność rekordów w obu wersjach magazynu.
- `keys` / `schemaVersion` — jawne metadane adaptera.

## Gwarancje bezpieczeństwa migracji

- Nie usuwa ani nie nadpisuje klucza v1.
- Nie zmienia schematu zapisanych rekordów v2.
- Nie migruje automatycznie do magazynu SFTools i nie kasuje danych źródłowych.
- Zachowuje wymagane pola strukturalne surowego eksportu SFTools (`identifier`, `group`) w `sftoolsRaw`, aby umożliwić późniejszą konwersję do `RawPlayer`. Usuwa pola sklepowe i dane uwierzytelniające (`webshopid`, tokeny, cookies, sesje, hasła, authorization).
- Weryfikuje zapis przez odczyt zwrotny przed dalszym renderowaniem interfejsu.

## Następny krok

Dodać adapter konwersji do natywnego modelu PlayerModel SFTools po ustaleniu pełnego schematu i testów round-trip. Dopiero wtedy można włączyć wspólny selektor postaci i wycofywać hostowe widoki. Samo podobieństwo pól nie wystarcza do bezpiecznej konwersji: SFTools przechowuje m.in. surowe pola gry, wyposażenie, zasoby i stan aktywności.
