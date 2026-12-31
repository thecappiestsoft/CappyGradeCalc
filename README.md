# CappyGradeCalc – kalkulator średnich ważonych

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [CappyGradeCalc na CappySoft.pl](https://cappysoft.pl/2026/12/25/cappygradecalc/)

**Aplikacja: https://app.cappysoft.pl/CappyGradeCalc/**

Narzędzie dla nauczyciela. Wklejasz oceny z wagami i od razu widzisz średnie, przewidywane oceny i odpowiedź na pytanie: „Co trzeba dostać, żeby mieć 4?”.

Otwórz `index.html` w przeglądarce. Nie trzeba niczego instalować ani zakładać konta. Aplikacja działa po polsku i po angielsku.

## Co jest w środku

- **Wklejanie:** tabela z e-dziennika lub arkusza, plik CSV albo zwykłe wiersze. Wagi z nagłówka, z nawiasu przy ocenie albo z nazwy rodzaju. Wpisy „nb” i „np” są pomijane, a niezrozumiałe zaznaczone.
- **Klasa:** średnie, przewidywane oceny, zagrożenia i osoby tuż przy progu. Wydruk i CSV.
- **Uczeń:** próbne oceny, pomijanie poprawionych i najniższa ocena potrzebna do każdego progu. Gdy jedna ocena nie wystarczy, widać, ile szóstek trzeba.
- **Zasady:** progi, wartość plusa i minusa, rodzaje ocen i wagi. Można je zapisać do pliku.
- **Tryb ucznia:** kalkulator bez danych klasy, z obliczeniami krok po kroku. Nadaje się na lekcję o średniej ważonej.

Wynik jest pomocniczy. Ocenę wystawia nauczyciel zgodnie ze statutem.

## Dane

Oceny znikają po zamknięciu karty, chyba że zaznaczysz „Pamiętaj”. Wtedy zostają w przeglądarce na tym komputerze. Nic nie jest wysyłane.

## Testy

    node tools/test.js
    node tools/przegladarka.js

Drugi wymaga Chrome. `node tools/ogladanie.js` zapisuje zrzuty ekranów w `tools/out`.

Licencja MIT. © 2026 [CappySoft.pl](https://cappysoft.pl/)

## Program na Windows, macOS i Linux

Gotowe wersje, które działają bez internetu i przeglądarki, są w [wydaniach](https://github.com/thecappiestsoft/CappyGradeCalc/releases/latest). Nie mają płatnego podpisu, więc przy pierwszym uruchomieniu system pokaże ostrzeżenie.

Buduje je GitHub Actions z folderu [`desktop/`](desktop): podnieś wersję w `desktop/package.json`, scal zmianę i dodaj tag z tym samym numerem, np. `v1.0.1`. Paczki trafią do szkicu wydania.
