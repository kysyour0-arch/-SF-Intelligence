# Integracja z modelem PlayerModel SFTools

Analiza oparta na przypiętej rewizji upstream:
`HafisCZ/sf-tools@e8983676b7c123a54758d2fd11d9779c3bd704fb`.

## Potwierdzony kontrakt

SFTools definiuje `RawPlayer` w `src/data/types.ts`. Wspólne pola obejmują:
- `name`, `prefix`, `timestamp`, `offset`, `own`, `save`;
- opcjonalne dane dodatkowe: `saveVersion`, `groupname`, `potions`, `status`, `fortress`, `units`, `achievements`, `pets`, `tower`, `chest`, `dummy`, `scrapbook`, `witch`, `idle`, `calendar`, `resources`, `deeds`, `equippedItems`, `backpackItems`, `dungeons` i inne.

`PlayerModel` przyjmuje `RawPlayer` bezpośrednio w konstruktorze:
- najpierw uruchamia `#initShared(data)`;
- potem wybiera `#initOwn(data)` albo `#initOther(data)` na podstawie `data.own`;
- dla `saveVersion === 2` parsuje nowy układ zapisu przez `ComplexDataType`;
- dla profilu własnego odczytuje dodatkowo zasoby, status, fortecę, toaletę, koło i kości;
- dla profilu innego gracza inicjalizuje ograniczony zestaw danych.

## Konsekwencje dla migracji

1. Nie konstruujemy PlayerModel z uproszczonego rekordu hosta (nazwa, poziom i pięć atrybutów). Brakuje wtedy danych binarnych i pól wymaganych przez parser.
2. Pierwszym źródłem do konwersji jest `character.sftoolsRaw`, czyli oryginalny eksport SFTools zachowany w profilu hosta.
3. Nie wolno sztucznie uzupełniać brakujących tablic zerami bez sprawdzenia wymagań konkretnej metody inicjalizującej — parser może odczytać niepoprawne przesunięcia i zwrócić wiarygodnie wyglądające, ale błędne statystyki.
4. `identifier` i `group` są polami strukturalnymi `RawEntry` (pierwsze wymagane, drugie używane do relacji z grupą/gildią). Zachowujemy je lokalnie w `sftoolsRaw`, ponieważ mogą być potrzebne do odtworzenia pełnego `RawPlayer`. Nie są to dane logowania. Nadal usuwamy `webshopid`, tokeny, cookies, sesje, hasła i nagłówki autoryzacji.
5. Konstruktor PlayerModel jest częścią źródeł Vue/TypeScript SFTools. W obecnym repo jest dostępny jako submodule, więc hostowy adapter nie może importować go bezpośrednio z katalogu statycznego `sftools/`.

## Plan właściwego połączenia

- Udostępnić kontrolowaną, przypiętą kopię źródeł SFTools jako rozwijany rdzeń (fork lub vendorowany source tree z zachowaniem licencji i upstream SHA).
- Dodać moduł Vue/TypeScript w tej samej kompilacji, który odczyta profile z adaptera hosta i utworzy PlayerModel z walidowanego RawPlayer.
- Dodać test round-trip: RawPlayer → PlayerModel → widok danych, z porównaniem poziomu, klasy, atrybutów, wyposażenia i zasobów z tym samym eksportem.
- Dopiero po testach podłączyć wspólny selektor wielu postaci do ekranów SFTools.

## Ograniczenie obecnego etapu

Aktualny adapter profili izoluje LocalStorage hosta i nie zmienia formatu SFTools. Nie oznacza to jeszcze, że SFTools natywnie odczytuje profile hosta. Ta integracja wymaga zmiany wewnątrz źródeł Vue/TypeScript silnika, a nie samego pliku statycznego HTML.
