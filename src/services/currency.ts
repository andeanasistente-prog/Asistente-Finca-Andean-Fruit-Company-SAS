import { CurrencyCode, DamageReport } from '../types';

export interface CurrencyMeta {
  code: CurrencyCode;
  name: string;
  symbol: string;
  locale: string;
  decimals: number;
}

export const CURRENCY_META: Record<CurrencyCode, CurrencyMeta> = {
  COP: {
    code: 'COP',
    name: 'Peso Colombiano',
    symbol: '$',
    locale: 'es-CO',
    decimals: 0,
  },
  USD: {
    code: 'USD',
    name: 'Dólar Estadounidense',
    symbol: 'US$',
    locale: 'en-US',
    decimals: 2,
  },
  EUR: {
    code: 'EUR',
    name: 'Euro',
    symbol: '€',
    locale: 'es-ES',
    decimals: 2,
  },
  MXN: {
    code: 'MXN',
    name: 'Peso Mexicano',
    symbol: 'MX$',
    locale: 'es-MX',
    decimals: 2,
  },
  PEN: {
    code: 'PEN',
    name: 'Sol Peruano',
    symbol: 'S/',
    locale: 'es-PE',
    decimals: 2,
  },
  CLP: {
    code: 'CLP',
    name: 'Peso Chileno',
    symbol: 'CLP$',
    locale: 'es-CL',
    decimals: 0,
  },
};

export const CURRENCY_LIST: CurrencyCode[] = [
  'COP',
  'USD',
  'EUR',
  'MXN',
  'PEN',
  'CLP',
];

// Fallback rates relative to 1 USD
export const DEFAULT_RATES_TO_USD: Record<CurrencyCode, number> = {
  USD: 1,
  COP: 4250,
  EUR: 0.92,
  MXN: 20.1,
  PEN: 3.75,
  CLP: 960,
};

export interface ExchangeRatesState {
  rates: Record<CurrencyCode, number>;
  lastUpdated: string;
  source: 'api' | 'manual' | 'fallback';
}

const SELECTED_CURRENCY_KEY = 'afc_selected_currency_v1';
const RATES_CACHE_KEY = 'afc_exchange_rates_v1';
const MANUAL_RATES_KEY = 'afc_manual_rates_v1';
const CACHE_TTL_MS = 12 * 60 * 60 * 1000;

export function getSavedCurrency(): CurrencyCode {
  try {
    const val = localStorage.getItem(SELECTED_CURRENCY_KEY) as CurrencyCode | null;
    if (val && val in CURRENCY_META) return val;
  } catch {
    // Ignore storage read errors
  }
  return 'COP';
}

export function saveSelectedCurrency(code: CurrencyCode): void {
  try {
    localStorage.setItem(SELECTED_CURRENCY_KEY, code);
  } catch {
    // Ignore storage write errors
  }
}

export function getInitialRatesState(): ExchangeRatesState {
  try {
    const manualRaw = localStorage.getItem(MANUAL_RATES_KEY);
    if (manualRaw) {
      const parsed = JSON.parse(manualRaw) as ExchangeRatesState;
      if (parsed && parsed.rates && parsed.rates.COP > 0) {
        return { ...parsed, source: 'manual' };
      }
    }
    const cachedRaw = localStorage.getItem(RATES_CACHE_KEY);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as ExchangeRatesState;
      if (parsed && parsed.rates && parsed.rates.COP > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    rates: { ...DEFAULT_RATES_TO_USD },
    lastUpdated: new Date().toISOString(),
    source: 'fallback',
  };
}

export function saveManualRates(
  rates: Record<CurrencyCode, number>
): ExchangeRatesState {
  const state: ExchangeRatesState = {
    rates: { ...DEFAULT_RATES_TO_USD, ...rates, USD: 1 },
    lastUpdated: new Date().toISOString(),
    source: 'manual',
  };
  try {
    localStorage.setItem(MANUAL_RATES_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage write errors
  }
  return state;
}

export function clearManualRatesOverride(): void {
  try {
    localStorage.removeItem(MANUAL_RATES_KEY);
  } catch {
    // Ignore
  }
}

export async function fetchDailyExchangeRates(
  forceRefresh = false
): Promise<ExchangeRatesState> {
  if (!forceRefresh) {
    try {
      const manualRaw = localStorage.getItem(MANUAL_RATES_KEY);
      if (manualRaw) {
        const parsed = JSON.parse(manualRaw) as ExchangeRatesState;
        if (parsed?.rates?.COP) return { ...parsed, source: 'manual' };
      }
      const cachedRaw = localStorage.getItem(RATES_CACHE_KEY);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw) as ExchangeRatesState;
        const age = Date.now() - new Date(parsed.lastUpdated).getTime();
        if (age < CACHE_TTL_MS && parsed?.rates?.COP) {
          return parsed;
        }
      }
    } catch {
      // Ignore cache error
    }
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return getInitialRatesState();
  }

  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD');
    if (!res.ok) throw new Error('No se pudo consultar la tasa diaria');
    const json = (await res.json()) as {
      result?: string;
      rates?: Record<string, number>;
    };
    if (!json.rates || !json.rates.COP) {
      throw new Error('Respuesta de tasas inválida');
    }

    const nextRates: Record<CurrencyCode, number> = {
      USD: 1,
      COP: Number(json.rates.COP) || DEFAULT_RATES_TO_USD.COP,
      EUR: Number(json.rates.EUR) || DEFAULT_RATES_TO_USD.EUR,
      MXN: Number(json.rates.MXN) || DEFAULT_RATES_TO_USD.MXN,
      PEN: Number(json.rates.PEN) || DEFAULT_RATES_TO_USD.PEN,
      CLP: Number(json.rates.CLP) || DEFAULT_RATES_TO_USD.CLP,
    };

    const nextState: ExchangeRatesState = {
      rates: nextRates,
      lastUpdated: new Date().toISOString(),
      source: 'api',
    };
    clearManualRatesOverride();
    try {
      localStorage.setItem(RATES_CACHE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore cache error
    }
    return nextState;
  } catch {
    return getInitialRatesState();
  }
}

export function convertAmount(
  amount: number,
  fromCurrency: CurrencyCode,
  toCurrency: CurrencyCode,
  rates: Record<CurrencyCode, number>,
  historicalFromRateToUsd?: number
): number {
  if (!Number.isFinite(amount)) return 0;
  if (fromCurrency === toCurrency) return amount;

  const fromRate =
    historicalFromRateToUsd && historicalFromRateToUsd > 0
      ? historicalFromRateToUsd
      : rates[fromCurrency] || DEFAULT_RATES_TO_USD[fromCurrency] || 1;
  const toRate = rates[toCurrency] || DEFAULT_RATES_TO_USD[toCurrency] || 1;

  const inUsd = fromCurrency === 'USD' ? amount : amount / fromRate;
  return toCurrency === 'USD' ? inUsd : inUsd * toRate;
}

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  includeCode = true
): string {
  const meta = CURRENCY_META[currency] || CURRENCY_META.COP;
  const rounded =
    meta.decimals === 0
      ? Math.round(amount)
      : Math.round(amount * 100) / 100;
  const formattedNumber = rounded.toLocaleString(meta.locale, {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  });
  return includeCode
    ? `${meta.symbol} ${formattedNumber} ${meta.code}`
    : `${meta.symbol} ${formattedNumber}`;
}

export function getReportCostInCurrency(
  report: DamageReport,
  field: 'estimatedCost' | 'actualCost',
  targetCurrency: CurrencyCode,
  rates: Record<CurrencyCode, number>
): number {
  const raw = report[field];
  if (typeof raw !== 'number' || Number.isNaN(raw)) return 0;
  const sourceCurrency: CurrencyCode = report.costCurrency || 'USD';
  return convertAmount(
    raw,
    sourceCurrency,
    targetCurrency,
    rates,
    report.costExchangeRateToUsd
  );
}
