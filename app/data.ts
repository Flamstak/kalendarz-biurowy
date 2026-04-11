// data.ts

// 1. Algorytm Gaussa do wyliczania Wielkanocy
export function getEaster(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  
  return new Date(year, month - 1, day);
}

// Funkcja pomocnicza do dodawania dni do daty
function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// Funkcja pomocnicza do formatowania daty na "MM-DD"
function formatMMDD(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${month}-${day}`;
}

// 2. Dynamiczne wyliczanie wszystkich świąt (stałych i ruchomych)
export function getSwietaDlaRoku(year: number): Record<string, string> {
  const easter = getEaster(year);
  const easterMonday = addDays(easter, 1);
  const bozeCialo = addDays(easter, 60);

  return {
    "01-01": "Nowy Rok",
    "01-06": "Trzech Króli",
    [formatMMDD(easter)]: "Wielkanoc",
    [formatMMDD(easterMonday)]: "Poniedziałek Wielkanocny",
    "05-01": "Święto Pracy",
    "05-03": "Święto Konstytucji 3 Maja",
    [formatMMDD(bozeCialo)]: "Boże Ciało",
    "08-15": "Wniebowzięcie NMP",
    "11-01": "Wszystkich Świętych",
    "11-11": "Święto Niepodległości",
    "12-25": "Boże Narodzenie",
    "12-26": "Drugi dzień Świąt",
  };
}

// Święta nietypowe mają stałe daty
export const SWIETA_NIETYPOWE: Record<string, string> = {
  "01-21": "Dzień Babci",
  "01-22": "Dzień Dziadka",
  "02-14": "Walentynki",
  "03-08": "Dzień Kobiet",
  "03-10": "Dzień Mężczyzn",
  "05-02": "Dzień Flagi",
  "05-26": "Dzień Matki",
  "06-01": "Dzień Dziecka",
  "06-23": "Dzień Ojca",
  "09-30": "Dzień Chłopaka",
  "10-14": "Dzień Nauczyciela",
  "12-06": "Mikołajki",
  "12-31": "Sylwester",
};

// 3. Dynamiczne niedziele handlowe
export function getNiedzieleHandloweDlaRoku(year: number): string[] {
  const getLastSunday = (monthIndex: number) => {
    const d = new Date(year, monthIndex + 1, 0);
    d.setDate(d.getDate() - d.getDay());
    return d;
  };

  const easter = getEaster(year);
  const sundayBeforeEaster = addDays(easter, -7);
  
  let grudzienHandlowa1 = new Date(year, 11, 24);
  grudzienHandlowa1.setDate(grudzienHandlowa1.getDate() - grudzienHandlowa1.getDay() - 7);
  let grudzienHandlowa2 = new Date(year, 11, 24);
  grudzienHandlowa2.setDate(grudzienHandlowa2.getDate() - grudzienHandlowa2.getDay() - 14);

  const dates = [
    getLastSunday(0), // Styczeń
    getLastSunday(3), // Kwiecień
    getLastSunday(5), // Czerwiec
    getLastSunday(7), // Sierpień
    sundayBeforeEaster,
    grudzienHandlowa1,
    grudzienHandlowa2
  ];

  return dates.map(d => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
}

// 4. Dynamiczne fazy księżyca
function getMoonPhaseFraction(date: Date): number {
  // Znana data nowiu: 6 stycznia 2000, 18:14 UTC
  const knownNewMoon = new Date(Date.UTC(2000, 0, 6, 18, 14, 0)).getTime();
  const target = date.getTime();
  const diff = target - knownNewMoon;
  const days = diff / (1000 * 60 * 60 * 24);
  
  let phase = (days % 29.530588853) / 29.530588853;
  if (phase < 0) phase += 1;
  return phase;
}

export function getFazaKsiezyca(year: number, month: number, day: number): string | null {
  const prev = getMoonPhaseFraction(new Date(Date.UTC(year, month, day - 1, 12, 0, 0)));
  const current = getMoonPhaseFraction(new Date(Date.UTC(year, month, day, 12, 0, 0)));
  const next = getMoonPhaseFraction(new Date(Date.UTC(year, month, day + 1, 12, 0, 0)));

  const isClosest = (target: number) => {
    const dist = (p: number) => Math.min(Math.abs(p - target), Math.abs(p - target - 1), Math.abs(p - target + 1));
    return dist(current) < dist(prev) && dist(current) <= dist(next);
  };

  if (isClosest(0)) return "🌑";
  if (isClosest(0.25)) return "🌓";
  if (isClosest(0.5)) return "🌕";
  if (isClosest(0.75)) return "🌗";

  return null;
}