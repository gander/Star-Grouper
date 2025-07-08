# GitHub Star Organizer

Automatyczna aplikacja CLI do organizacji gwiazdek GitHub przy użyciu sztucznej inteligencji OpenAI.

## Opis

GitHub Star Organizer to aplikacja Node.js, która automatycznie organizuje Twoje oznaczone gwiazdką repozytoria GitHub w sensowne grupy. Wykorzystuje sztuczną inteligencję (OpenAI GPT-4o) do analizy i kategoryzacji repozytoriów na podstawie ich technologii, typu oraz specjalnych cech.

### Główne funkcje

- **Automatyczna kategoryzacja** - AI analizuje repozytoria i przypisuje je do odpowiednich grup
- **Trzy poziomy kategorii**:
  - Języki/Technologie (maks. 10 grup): PHP, JavaScript+TypeScript+Node.js, Python, itp.
  - Typy repozytoriów (maks. 10 grup): framework, library, tool, template, itp.
  - Specjalne cechy (maks. 10 grup): performance, async, memory-efficient, streaming, itp.
- **Wielogrupowość** - jedno repozytorium może należeć do wielu grup
- **Automatyczne tworzenie grup** - tworzy nowe grupy gdy potrzeba
- **Tryb testowy** - możliwość uruchomienia bez wprowadzania zmian
- **Obsługa limitów GitHub** - maksymalnie 32 grupy (30 + 2 zapasowe)

## Wymagania

- Node.js (wersja 14 lub nowsza)
- Token GitHub Personal Access z uprawnieniami `user` i `repo`
- Klucz API OpenAI

## Instalacja i konfiguracja

### Krok 1: Pobranie aplikacji

Aplikacja jest dostępna jako pojedynczy plik wykonywalny w folderze `dist/`:

```bash
# Sklonuj repozytorium lub pobierz plik dist/app.js
cd dist/
```

### Krok 2: Konfiguracja środowiska

1. Skopiuj plik przykładowej konfiguracji:
```bash
cp .env.example .env
```

2. Edytuj plik `.env` i uzupełnij wymagane dane:
```env
# Konfiguracja GitHub
GITHUB_TOKEN=ghp_twój_token_github_tutaj
GITHUB_USERNAME=twoja_nazwa_użytkownika_github

# Konfiguracja OpenAI
OPENAI_API_KEY=sk-twój_klucz_openai_tutaj
OPENAI_MODEL=gpt-4o

# Konfiguracja logowania (opcjonalne)
LOG_LEVEL=info
```

### Krok 3: Uzyskanie kluczy API

#### Token GitHub
1. Idź do [GitHub Settings > Personal access tokens](https://github.com/settings/tokens)
2. Kliknij "Generate new token (classic)"
3. Wybierz uprawnienia: `user` (wszystkie) i `repo` (wszystkie)
4. Skopiuj wygenerowany token

#### Klucz OpenAI
1. Idź do [OpenAI API Keys](https://platform.openai.com/api-keys)
2. Kliknij "Create new secret key"
3. Skopiuj klucz (zaczyna się od `sk-`)

## Użycie

### Podstawowe uruchomienie

```bash
# Tryb normalny - wprowadza zmiany
node app.js

# Tryb testowy - pokazuje co zostałoby zrobione bez wprowadzania zmian
node app.js --dry-run

# Tryb szczegółowy - pokazuje dodatkowe informacje
node app.js --verbose

# Połączenie trybów
node app.js --dry-run --verbose
```

### Opcje wiersza poleceń

- `--dry-run`, `-d` - Uruchom bez wprowadzania zmian (tryb testowy)
- `--verbose`, `-v` - Wyświetlaj szczegółowe informacje
- `--help` - Pokaż pomoc
- `--version` - Pokaż wersję

### Automatyzacja z crontab

Aby aplikacja działała automatycznie w regularnych odstępach czasu:

```bash
# Edytuj crontab
crontab -e

# Dodaj linię do uruchomienia co 6 godzin
0 */6 * * * /usr/bin/node /ścieżka/do/dist/app.js

# Lub codziennie o 2:00 w nocy
0 2 * * * /usr/bin/node /ścieżka/do/dist/app.js
```

## Logowanie

Aplikacja tworzy szczegółowe logi w folderze `logs/`:
- `app.log` - wszystkie operacje
- `error.log` - tylko błędy
- `exceptions.log` - nieobsłużone wyjątki

## Jak działa

1. **Pobieranie** - Aplikacja pobiera listę Twoich oznaczonych gwiazdką repozytoriów
2. **Analiza istniejących grup** - Sprawdza już istniejące grupy gwiazdek
3. **Identyfikacja niezgrupowanych** - Znajduje repozytoria bez przypisanych grup
4. **Kategoryzacja AI** - Każde repozytorium jest analizowane przez OpenAI
5. **Tworzenie grup** - Tworzy nowe grupy gdy potrzeba
6. **Przypisywanie** - Dodaje repozytoria do odpowiednich grup

## Ograniczenia

- Maksymalnie 32 grupy gwiazdek na GitHub (ograniczenie platformy)
- Aplikacja respektuje limity API GitHub i OpenAI
- Requires internet connection for API calls

## Rozwiązywanie problemów

### Błędy autoryzacji
- Upewnij się, że token GitHub ma odpowiednie uprawnienia
- Sprawdź czy klucz OpenAI jest aktywny i ma wystarczający limit

### Brak grup
- Aplikacja automatycznie utworzy grupy jeśli nie istnieją
- W trybie `--dry-run` możesz zobaczyć co zostałoby utworzone

### Limit grup
- GitHub pozwala na maksymalnie 32 grupy
- Aplikacja wykorzysta grupy zapasowe jeśli osiągnie limit w kategorii

## Autor

**Adam Gąsowski** - Twórca i główny developer

## Licencja

Ten projekt jest udostępniony na licencji MIT. Zobacz plik [LICENSE](LICENSE) dla szczegółów.

Copyright (c) 2025 Adam Gąsowski

## Wsparcie

W przypadku problemów:
1. Sprawdź logi w folderze `logs/`
2. Uruchom z opcją `--verbose` dla więcej informacji
3. Użyj `--dry-run` do testowania bez zmian