# Prośba o oficjalną integrację read-only — S&F Intelligence

Dzień dobry,

rozwijam niezależną, przeglądarkową aplikację społecznościową/analityczną dla graczy Shakes & Fidget pod nazwą **S&F Intelligence**.

Chciałbym zapytać, czy Playa Games udostępnia lub planuje udostępnić oficjalny, udokumentowany sposób integracji dla zewnętrznych aplikacji, który pozwalałby użytkownikowi:

- zalogować się przez oficjalny mechanizm Playa Games (OAuth/SSO lub inny zatwierdzony przepływ), bez przekazywania hasła aplikacji zewnętrznej;
- wyrazić zgodę na dostęp wyłącznie do odczytu (read-only) własnych postaci;
- pobierać podstawowe dane postaci, takie jak klasa, poziom, świat, atrybuty, ekwipunek i gildia — w zakresie, który Playa Games uzna za dozwolony;
- ręcznie odświeżać dane na żądanie użytkownika, bez automatyzowania rozgrywki i bez wykonywania jakichkolwiek działań w grze.

Aplikacja ma działać wyłącznie w przeglądarce, także na urządzeniach mobilnych. Nie chcemy przechowywać haseł, przechwytywać ciasteczek/sesji, odtwarzać prywatnych endpointów ani wykonywać zapytań, które nie zostały oficjalnie dopuszczone.

Proszę o informację:
1. Czy istnieje publiczne lub partnerskie API/SDK do takiego odczytu?
2. Czy dostępne jest oficjalne OAuth/SSO dla zewnętrznych aplikacji?
3. Czy można uzyskać zgodę na ograniczony, ręcznie uruchamiany odczyt danych własnej postaci?
4. Jeśli nie ma takiej możliwości, czy istnieje zatwierdzony format eksportu danych lub inny rekomendowany sposób integracji?

Chętnie dostosuję aplikację do limitów, zakresów uprawnień, wymagań bezpieczeństwa i warunków licencyjnych Playa Games.

Z góry dziękuję za odpowiedź.

Z poważaniem,
Twórca S&F Intelligence
