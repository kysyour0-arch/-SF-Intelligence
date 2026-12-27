# Inwentaryzacja modułów przed scaleniem interfejsu

Stan sprawdzony na bazie aktualnej gałęzi main i przypiętej rewizji SFTools.

## Moduły hosta S&F Intelligence

| Widok | Obecna funkcja | Plan |
|---|---|---|
| overview | Panel startowy, skróty, stan profili, instrukcja Endpoint | Zastąpić startowym pulpitem w nawigacji SFTools; zachować przydatne skróty |
| characters | Wiele profili, import/eksport, edycja i historia | Zachować i przenieść jako natywny moduł profili |
| items | Własna baza przedmiotów, ekwipunki i porównywarka | Połączyć z Inventory SFTools; zachować własną bibliotekę i porównania, jeśli nie mają odpowiednika |
| dungeons | Prosty planer parametrów lochów | Zastąpić pełnym SFTools Dungeons po sprawdzeniu funkcji; zachować wyłącznie unikalne analizy |
| optimizer | Ranking/wagi parametrów | Sprawdzić pokrycie przez Analyzer i Build Planner; przenieść brakujące funkcje |
| economy | Kalkulator ROI i dziennik zasobów | Zachować jako własny moduł, jeśli SFTools nie ma odpowiednika |
| world | Eksplorator danych gry | Połączyć z Bestiary, Pets, Fortress, Underworld, Raids, Scrapbook i innymi modułami SFTools |
| guild | Lokalna analiza składu gildii z importu | Połączyć z Guilds; zachować analizę wielu lokalnych profili |
| assistant | Lokalna analiza kompletności i wskazówki | Zachować jako własny moduł; obecnie nie jest zewnętrznym AI |
| engine | Pełny SFTools osadzony w iframe oraz mosty profili | Docelowy rdzeń aplikacji; usunąć iframe dopiero po migracji tras i danych |

## Moduły SFTools dostępne w przypiętej rewizji

Entry points: analyzer, attributes, bestiary, blacksmith, build-planner, calendar, changelog, dungeon-break, dungeons, fortress, guilds, hell-raids, hellevator, hydra, idle, index, inventory, pets, portal, privacy, raids, request, scrapbook, simulator, stats, terms, underworld.

## Ważne obserwacje techniczne

- SFTools używa Vue 3 + TypeScript + Vite. Główny entrypoint strony startowej tworzy widok IndexPage przez fabrykę stron.
- SFTools ma własne modele gracza i przedmiotów, lokalny StoreWrapper oraz moduły integracji statystyk. Należy rozszerzyć te mechanizmy, a nie utrzymywać drugą niezależną implementację modelu.
- W obecnym host app profile i przedmioty są w LocalStorage pod kluczami sf_intelligence_characters_v2 oraz sf_intelligence_items_v1. Migrator musi odczytywać te klucze bez ich kasowania.
- Aktualny silnik jest submodulem, a nie zwykłym katalogiem źródłowym hosta. Aby rozwijać własny rdzeń bez ingerowania w upstream, należy przygotować kontrolowaną kopię/fork źródeł i jawnie śledzić rewizję bazową.
- Wersja docelowa powinna korzystać z routera/entrypointów SFTools i wspólnego modelu PlayerModel; statyczne strony i iframe są tylko etapem przejściowym.

## Priorytet migracji

1. Profile i dane postaci — najpierw, bo od nich zależy ekwipunek, gildia i mosty symulatorów.
2. Nawigacja i układ — dopiero po uruchomieniu profili w nowym rdzeniu.
3. Unikalne moduły: ekonomia, lokalny asystent i rozszerzone porównania.
4. Usuwanie duplikatów i starego host shell — na końcu, po testach regresji.
