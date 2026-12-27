# Integracja S&F — etap 0.3.0

## Stan potwierdzony

Oficjalny Community Portal Playa Games:
- https://home.sfgame.net/en/stats/
- udostępnia publiczne rankingi postaci i gildii;
- po wybraniu postaci pokazuje klasę, poziom, świat, ranking, honor oraz atrybuty;
- pokazuje historię rozwoju poziomu i rankingu w Hall of Fame za ostatnie sześć miesięcy.

Dokumentacja producenta:
https://playa-games.helpshift.com/hc/pl/4-shakes-fidget-1653988985/faq/260-what-is-the-community-portal/

## Czego nie potwierdzono

Nie znaleziono publicznej dokumentacji API ani oficjalnego OAuth dla zewnętrznych aplikacji, który pozwalałby:
- logować użytkownika do jego S&F Account z poziomu S&F Intelligence;
- otrzymać autoryzowany token dla aplikacji;
- odczytywać prywatne dane wszystkich postaci, pełny ekwipunek, runy, klejnoty, mikstury, zasoby i stan fortecy.

Oficjalny Community Portal i logowanie do sklepu nie są równoznaczne z publicznym API. Character ID jest przeznaczony do logowania do WebShop/Community Page; oficjalne FAQ ostrzega, aby go chronić i nie przekazywać osobom trzecim.

## Bezpieczeństwo / decyzja architektoniczna

- Nigdy nie prosić użytkownika o hasło do gry, Character ID ani ciasteczka sesyjne w aplikacji.
- Nie implementować reverse engineeringu prywatnych endpointów SSO/gry ani odtwarzania ich mechanizmu logowania.
- Nie przechowywać tokenów logowania do Playa w localStorage ani w repozytorium.
- Dopóki Playa Games nie udostępni zatwierdzonego API/OAuth, aplikacja może otwierać oficjalny portal jako zewnętrzną stronę i przechowywać lokalne profile uzupełniane przez import.
- Publiczne statystyki można zintegrować automatycznie dopiero po ustaleniu dozwolonego, stabilnego interfejsu dostępu i zasad korzystania z niego.

## Kolejne kroki do pełnej integracji

1. Wysłać do supportu Playa Games prośbę o oficjalne API/OAuth lub pisemną zgodę na read-only integrację.
2. Ustalić zakres danych, limity, sposób identyfikacji postaci, CORS oraz zasady cache.
3. Po otrzymaniu odpowiedzi zaprojektować backend proxy (np. Cloudflare Worker), aby nie umieszczać sekretów w aplikacji GitHub Pages.
4. Dodać synchronizację ręczną, historię zmian i obsługę wielu postaci.
5. Testować wyłącznie na danych i metodach zatwierdzonych przez Playa Games.
