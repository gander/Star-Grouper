# Polityka Prywatności - GitHub Star Organizer

## Wprowadzenie

GitHub Star Organizer ("aplikacja") szanuje Twoją prywatność i zobowiązuje się do ochrony Twoich danych osobowych. Ta polityka prywatności wyjaśnia, jakie dane zbieramy, jak je wykorzystujemy i jakie masz prawa.

## Dane które zbieramy

### 1. Dane GitHub
- Lista Twoich oznaczonych gwiazdką repozytoriów
- Informacje o repozytoriach (nazwa, opis, język programowania, tematy)
- Istniejące grupy gwiazdek
- Twoja nazwa użytkownika GitHub

### 2. Dane logowania
- Informacje o działaniu aplikacji (czas wykonania, błędy, statystyki)
- Informacje techniczne (wersja Node.js, system operacyjny)

## Jak wykorzystujemy Twoje dane

### 1. Główne funkcje
- **Organizacja gwiazdek**: Analizujemy Twoje repozytoria aby utworzyć sensowne grupy
- **Kategoryzacja AI**: Wysyłamy metadane repozytoriów do OpenAI w celu kategoryzacji
- **Tworzenie grup**: Tworzymy nowe grupy gwiazdek na Twoim koncie GitHub

### 2. Cele techniczne
- **Logowanie**: Monitorowanie działania aplikacji i rozwiązywanie problemów
- **Rate limiting**: Zarządzanie limitami API aby uniknąć blokad

## Udostępnianie danych

### OpenAI API
- Wysyłamy metadane repozytoriów (nazwa, opis, język, tematy) do OpenAI
- Nie wysyłamy kodu źródłowego ani zawartości repozytoriów
- OpenAI może wykorzystywać te dane zgodnie ze swoją polityką prywatności

### GitHub API
- Aplikacja działa wyłącznie w ramach Twojego konta GitHub
- Nie udostępniamy Twoich danych innym użytkownikom

### Nie sprzedajemy danych
- Nigdy nie sprzedajemy, nie wynajmujemy ani nie udostępniamy komercyjnie Twoich danych osobowych

## Bezpieczeństwo danych

### 1. Klucze API
- Klucze API są przechowywane lokalnie w pliku .env
- Nie są wysyłane nigdzie poza autoryzowanymi API (GitHub, OpenAI)
- Używaj bezpiecznych uprawnień tokenów (tylko niezbędne)

### 2. Dane lokalne
- Logi są przechowywane lokalnie na Twoim urządzeniu
- Możesz je usunąć w dowolnym momencie

### 3. Transmisja
- Wszystkie połączenia z API używają szyfrowania HTTPS
- Nie przechowujemy danych w chmurze

## Twoje prawa

### 1. Kontrola danych
- Możesz w każdej chwili zatrzymać używanie aplikacji
- Możesz usunąć utworzone grupy gwiazdek przez interfejs GitHub
- Możesz usunąć lokalne logi i pliki konfiguracyjne

### 2. Dostęp do danych
- Wszystkie dane są dostępne lokalnie na Twoim urządzeniu
- Logi znajdują się w folderze `logs/`

### 3. Usunięcie danych
- Usuń plik .env aby usunąć konfigurację
- Usuń folder logs/ aby usunąć historię działania
- Odwołaj token GitHub aby zapobiec dalszemu dostępowi

## Zmiany w polityce

Jeśli wprowadzimy zmiany w tej polityce prywatności, zaktualizujemy datę "ostatniej aktualizacji" poniżej. Kontynuowanie używania aplikacji oznacza akceptację zmian.

## Kontakt

**Autor**: Adam Gąsowski

Ta aplikacja jest projektem open source. W sprawach dotyczących prywatności możesz:
- Przejrzeć kod źródłowy
- Zgłosić problem przez system issue trackera
- Skontaktować się z autorem

## Zewnętrzne polityki

- [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement)
- [OpenAI Privacy Policy](https://openai.com/privacy)

## Zgodność z prawem

Ta aplikacja jest zaprojektowana do zgodności z:
- RODO (Rozporządzenie o Ochronie Danych Osobowych)
- CCPA (California Consumer Privacy Act)
- Innymi lokalnymi przepisami o ochronie danych

---

**Ostatnia aktualizacja**: 8 lipca 2025

**Wersja**: 1.0