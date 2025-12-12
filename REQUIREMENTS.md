📘 Project Requirements — DCA Strategy Simulator App (Next.js, TS, shadcn, Tailwind, i18next)

1. Cel projektu

Stworzyć nowoczesną aplikację webową umożliwiającą:

uruchamianie i zarządzanie strategiami DCA z różnymi parametrami,

analizę wyników symulacji,

prezentację danych historycznych i wyników optymalizacji strategii,

wizualizację transakcji i zachowania strategii na wykresach,

obsługę wielu datasetów (np. BTC, ETH, własne dane użytkownika),

przetestowanie – również automatyczne – wielu wariantów strategii w celu znalezienia najbardziej opłacalnych parametrów.

2. Wymagania Techniczne
   2.1. Stack

Next.js 14+ with App Router

TypeScript (strict mode)

TailwindCSS

shadcn/ui

Zustand lub Redux Toolkit – stan aplikacji (do wyboru przez implementatora)

i18next – główny język: angielski (EN); wsparcie dla dowolnych języków, m.in. PL

Charting library – preferowane:

Recharts (zgodne ze shadcn i React)

Alternatywnie Chart.js lub Visx

File upload & parse: import lokalnych datasetów (JSON/CSV) zgodnych z formatem PricePoint

2.2. Architektura

Aplikacja SPA + SSR dla SEO (Next.js)

Modularna architektura folderów w app/

Komponenty reusable w components/ui/ i components/features/…

Obsługa danych:

local storage dla prostych rzeczy (np. ostatnio wybrane parametry)

możliwość przyszłego podpięcia bazy danych (np. Supabase) — nie wymóg

3. Wymagania Funkcjonalne
   3.1. Strona główna

Prezentacja głównych funkcji aplikacji.

Przycisk do uruchomienia nowej symulacji.

Linki do dokumentacji i przewodnika użytkownika.

Wybór języka (i18next switcher).

3.2. Strona: Dataset Manager

Użytkownik może:

wybrać istniejące dataset-y (BTC, ETH itd.),

przejrzeć metadane datasetu:

ilość punktów,

zakres czasowy,

częstotliwość (daily/hourly),

dodać własny dataset poprzez upload pliku:

JSON zgodny z listą "PricePoint[]"

CSV:

kolumny: timestamp,price

aplikacja waliduje format i pokazuje błędy.

3.3. Strona: Run Simulation

Formularz z parametrami symulacji — mapuje 1:1 na kod w Twojej funkcji:

Parametry wejściowe

Dataset (dropdown)

Period selector:

datepicker „start”

datepicker „end”

baseBuyAmount – input numeric

buyIntervalMs – dropdown:

1h, 1d, 7d, 30d, custom (input)

lookBackMs – dropdown: analogicznie

Strategie DIP:

dipMultiplier

dipThresholdPercent

dipExtraMultiple

Strategie Rise:

riseMultiplier

Selling:

toggle allowSelling

sellMaximumPortfolioPercent

Po uruchomieniu symulacji

Aplikacja pokazuje:

wykres ceny,

wykres punktów kupna/sprzedaży:

buy = zielona kropka,

sell = czerwona strzałka,

wielkość markerów ∝ wydanej kwocie,

tabelę transakcji:

timestamp,

price,

fiatSpent,

assetAcquired,

deviationPercent,

type (DIP BUY, RISE BUY, SELL),

wynik końcowy:

totalFiat

totalAsset

final portfolio value

profit %

eksport wyników do:

CSV,

JSON.

3.4. Strona: Parameter Optimization

Odpowiada funkcji optimizeParameters() z kodu.

Użytkownik może:

wskazać dataset,

określić okres czasu,

ustawić siatki wartości dla:

buyIntervalMs

lookBackMs

dipMultiplier

riseMultiplier

dipThresholdPercent

dipExtraMultiple

allowSelling

sellMaximumPortfolioPercent

Po odpaleniu optymalizacji:

aplikacja przetwarza wszystkie kombinacje,

pokazuje:

ranking TOP N najlepszych konfiguracji,

najlepszy wynik z parametrami,

wykres porównujący wyniki wielu strategii (optional),

heatmapę parametrów vs profit (optional),

możliwość uruchomienia symulacji z wybranego zestawu wyników.

3.5. Strona: Strategy Explorer / Compare

Umożliwia porównanie kilku symulacji:

user wybiera X zestawów parametrów,

aplikacja uruchamia wszystkie,

nakłada wyniki na wspólny wykres:

wartość portfela

transakcje

tabela porównawcza wyników:

totalFiat, totalAsset, finalValue, profit%

3.6. Strona: Data Visualizer

wizualizacja czystych danych (datasetu):

wykres ceny,

zooming,

możliwość pokazania:

średnich kroczących,

odchylenia standardowego,

eksport wykresu do PNG/SVG.

3.7. Ustawienia (Settings)

wybór języka (i18next),

theme switcher (dark/light),

defaultowe wartości parametrów symulacji,

zarządzanie zapisanymi presetami strategii.

3.8. Presets / Strategy Templates

Użytkownik może:

zapisywać zestawy parametrów jako preset,

ładować preset na stronę „Run Simulation”,

eksport/import presetów.

4. Wymagania Niefunkcjonalne
   4.1. Wydajność

optymalizacja wykresów przy datasetach >100k punktów,

symulacje muszą działać client-side lub server-side (SSR/Server Actions),

optymalizacja parametru powinna działać asynchronicznie i nie blokować UI (loading states).

4.2. UX & UI

shadcn + Tailwind zgodnie ze standardami projektowymi,

wszystkie formularze z walidacją i opisami tooltipów,

pełna responsywność (mobile + desktop).

4.3. i18n

i18next z namespaces:

common

simulation

dataset

optimizer

settings

navigation

fallback language: en

pliki w /locales/{lang}/{namespace}.json

5. Format danych
   PricePoint
   {
   timestamp: number, // ms
   price: number
   }

Period
{
start: number,
end: number
}

Symulacja – output
{
profitPercent: number,
totalFiat: number,
totalAsset: number,
finalValue: number,
operations: [
{
timestamp,
price,
fiatSpent,
assetAcquired,
deviation,
type
}
]
}
