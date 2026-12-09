import type { MarketSessionState } from './types';

// Representative NSE fixed trading holidays (DD/MM/YYYY)
const NSE_HOLIDAYS_DDMMYYYY = new Set<string>([
  '26/01/2026',
  '03/03/2026',
  '26/03/2026',
  '31/03/2026',
  '03/04/2026',
  '14/04/2026',
  '01/05/2026',
  '28/05/2026',
  '26/06/2026',
  '15/08/2026',
  '14/09/2026',
  '02/10/2026',
  '20/10/2026',
  '10/11/2026',
  '24/11/2026',
  '25/12/2026',
]);

export function getISTParts(date: Date = new Date()): {
  day: string;
  month: string;
  year: string;
  hours: number;
  minutes: number;
  seconds: number;
  weekday: string;
  dateDDMMYYYY: string;
  timeHHMMSS: string;
  fullIST: string;
} {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'short',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }

  const day = map.day ?? '01';
  const month = map.month ?? '01';
  const year = map.year ?? '2026';
  const hours = Number(map.hour === '24' ? '0' : map.hour ?? '0');
  const minutes = Number(map.minute ?? '0');
  const seconds = Number(map.second ?? '0');
  const weekday = map.weekday ?? 'Mon';

  const dateDDMMYYYY = `${day}/${month}/${year}`;
  const timeHHMMSS = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return {
    day,
    month,
    year,
    hours,
    minutes,
    seconds,
    weekday,
    dateDDMMYYYY,
    timeHHMMSS,
    fullIST: `${dateDDMMYYYY} ${timeHHMMSS} IST`,
  };
}

export function getIndianMarketSession(date: Date = new Date()): {
  state: MarketSessionState;
  labelEn: string;
  labelMr: string;
  nextMilestoneEn: string;
  nextMilestoneMr: string;
  isPreMarketWindow: boolean;
  isLiveTradingWindow: boolean;
  ist: ReturnType<typeof getISTParts>;
} {
  const ist = getISTParts(date);

  if (ist.weekday === 'Sat' || ist.weekday === 'Sun') {
    return {
      state: 'WEEKEND_CLOSED',
      labelEn: 'NSE/BSE Closed (Weekend)',
      labelMr: 'NSE/BSE बंद (शनिवार/रविवार)',
      nextMilestoneEn: 'Pre-open resumes Monday 09:00 IST',
      nextMilestoneMr: 'प्री-ओपन सोमवार ०९:०० IST ला सुरू होईल',
      isPreMarketWindow: false,
      isLiveTradingWindow: false,
      ist,
    };
  }

  if (NSE_HOLIDAYS_DDMMYYYY.has(ist.dateDDMMYYYY)) {
    return {
      state: 'HOLIDAY_CLOSED',
      labelEn: 'NSE/BSE Exchange Holiday',
      labelMr: 'NSE/BSE बाजार सुट्टी',
      nextMilestoneEn: 'Next trading day Pre-open 09:00 IST',
      nextMilestoneMr: 'पुढील ट्रेडिंग दिवशी ०९:०० IST ला सुरू होईल',
      isPreMarketWindow: false,
      isLiveTradingWindow: false,
      ist,
    };
  }

  const totalMinutes = ist.hours * 60 + ist.minutes;
  const preOpenStart = 9 * 60; // 09:00 IST
  const regularStart = 9 * 60 + 15; // 09:15 IST
  const regularEnd = 15 * 60 + 30; // 15:30 IST

  if (totalMinutes >= preOpenStart && totalMinutes < regularStart) {
    return {
      state: 'PRE_OPEN',
      labelEn: 'Pre-Open Session (09:00–09:15 IST)',
      labelMr: 'प्री-ओपन सत्र (०९:००–०९:१५ IST)',
      nextMilestoneEn: 'Regular market opens at 09:15 IST',
      nextMilestoneMr: 'नियमित बाजार ०९:१५ IST ला उघडेल',
      isPreMarketWindow: true,
      isLiveTradingWindow: false,
      ist,
    };
  }

  if (totalMinutes >= regularStart && totalMinutes <= regularEnd) {
    return {
      state: 'REGULAR',
      labelEn: 'Regular Market Session (09:15–15:30 IST)',
      labelMr: 'नियमित बाजार सुरू (०९:१५–१५:३० IST)',
      nextMilestoneEn: 'Market closes at 15:30 IST',
      nextMilestoneMr: 'बाजार १५:३० IST ला बंद होईल',
      isPreMarketWindow: false,
      isLiveTradingWindow: true,
      ist,
    };
  }

  return {
    state: 'POST_CLOSE',
    labelEn: 'After-Hours / Closed',
    labelMr: 'बाजार बंद (नियमित वेळेबाहेर)',
    nextMilestoneEn: 'Pre-open session starts 09:00 IST',
    nextMilestoneMr: 'प्री-ओपन सत्र सकाळी ०९:०० IST ला सुरू होईल',
    isPreMarketWindow: false,
    isLiveTradingWindow: false,
    ist,
  };
}

export function formatINR(value: number, decimals = 2): string {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  return `${sign}₹${abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatIndianNumber(value: number): string {
  return value.toLocaleString('en-IN');
}

export function isWithinQuietHours(
  startHHMM: string,
  endHHMM: string,
  date: Date = new Date()
): boolean {
  const ist = getISTParts(date);
  const current = ist.hours * 60 + ist.minutes;
  const [sh, sm] = startHHMM.split(':').map(Number);
  const [eh, em] = endHHMM.split(':').map(Number);
  if (Number.isNaN(sh) || Number.isNaN(sm) || Number.isNaN(eh) || Number.isNaN(em)) {
    return false;
  }
  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;
  if (startMin <= endMin) {
    return current >= startMin && current <= endMin;
  }
  // Overnight quiet window e.g. 22:00 to 08:30
  return current >= startMin || current <= endMin;
}
