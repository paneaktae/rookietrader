import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  BarChart3,
  BrainCircuit,
  BriefcaseBusiness,
  ChevronDown,
  CircleDollarSign,
  ExternalLink,
  LineChart,
  Newspaper,
  PieChart,
  Plus,
  Radar,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart as ReLineChart,
  Pie,
  PieChart as RePieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './styles.css';

const STOCKS = [
  { symbol: 'AAPL', name: 'Apple', sector: 'Technology', base: 196.6, volatility: 0.9 },
  { symbol: 'MSFT', name: 'Microsoft', sector: 'Technology', base: 485.1, volatility: 1.0 },
  { symbol: 'NVDA', name: 'NVIDIA', sector: 'Semiconductors', base: 144.2, volatility: 1.8 },
  { symbol: 'TSLA', name: 'Tesla', sector: 'Consumer Cyclical', base: 185.7, volatility: 2.2 },
  { symbol: 'AMZN', name: 'Amazon', sector: 'Consumer Cyclical', base: 182.8, volatility: 1.1 },
  { symbol: 'GOOGL', name: 'Alphabet', sector: 'Communication', base: 176.4, volatility: 0.8 },
  { symbol: 'META', name: 'Meta', sector: 'Communication', base: 502.5, volatility: 1.4 },
  { symbol: 'JPM', name: 'JPMorgan', sector: 'Financials', base: 218.9, volatility: 0.7 },
  { symbol: 'SPCX', name: 'SPAC and New Issue ETF', sector: 'Financials', base: 25.2, volatility: 0.6 },
];

const INITIAL_PORTFOLIO = [];

const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

const POSITIVE_NEWS_TERMS = [
  'beat', 'beats', 'raise', 'raised', 'upgrade', 'upgraded', 'growth', 'record', 'profit', 'surge',
  'rally', 'strong', 'demand', 'approval', 'partnership', 'launch', 'buyback', 'dividend',
];
const NEGATIVE_NEWS_TERMS = [
  'miss', 'misses', 'cut', 'downgrade', 'downgraded', 'lawsuit', 'probe', 'weak', 'fall', 'falls',
  'drop', 'drops', 'risk', 'recall', 'delay', 'layoff', 'tariff', 'inflation', 'rate hike',
];

const THAI_NEWS_TERMS = [
  ['rate hike', 'การขึ้นดอกเบี้ย'],
  ['interest rates', 'อัตราดอกเบี้ย'],
  ['inflation', 'เงินเฟ้อ'],
  ['federal reserve', 'ธนาคารกลางสหรัฐ'],
  ['fed', 'ธนาคารกลางสหรัฐ'],
  ['earnings', 'ผลประกอบการ'],
  ['revenue', 'รายได้'],
  ['profit', 'กำไร'],
  ['margin', 'อัตรากำไร'],
  ['growth', 'การเติบโต'],
  ['demand', 'ความต้องการซื้อ'],
  ['supply chain', 'ซัพพลายเชน'],
  ['upgrade', 'ปรับคำแนะนำขึ้น'],
  ['downgrade', 'ปรับคำแนะนำลง'],
  ['lawsuit', 'คดีความ'],
  ['probe', 'การตรวจสอบ'],
  ['risk', 'ความเสี่ยง'],
  ['strong', 'แข็งแกร่ง'],
  ['weak', 'อ่อนแอ'],
  ['record', 'ทำสถิติใหม่'],
  ['surge', 'พุ่งขึ้น'],
  ['rally', 'ปรับขึ้นแรง'],
  ['fall', 'ปรับลง'],
  ['drop', 'ลดลง'],
  ['market', 'ตลาด'],
  ['stock', 'หุ้น'],
  ['shares', 'หุ้น'],
  ['price action', 'พฤติกรรมราคา'],
  ['price', 'ราคา'],
  ['volume', 'ปริมาณซื้อขาย'],
  ['valuations', 'มูลค่าประเมิน'],
  ['valuation', 'มูลค่าประเมิน'],
  ['analyst', 'นักวิเคราะห์'],
  ['consumer', 'ผู้บริโภค'],
  ['cloud', 'คลาวด์'],
  ['chip', 'ชิป'],
  ['semiconductor', 'เซมิคอนดักเตอร์'],
  ['ai', 'AI'],
  ['electric vehicle', 'รถยนต์ไฟฟ้า'],
  ['ev', 'EV'],
  ['advertising', 'โฆษณา'],
  ['bank', 'ธนาคาร'],
  ['credit', 'สินเชื่อ'],
  ['capital markets', 'ตลาดทุน'],
  ['liquidity', 'สภาพคล่อง'],
  ['deal', 'ดีล'],
  ['spac', 'SPAC'],
  ['etf', 'ETF'],
];

const FALLBACK_NEWS = {
  AAPL: [
    { headline: 'Apple demand outlook stays tied to iPhone upgrade cycle and services growth', summary: 'Hardware replacement demand, services margins, and China sales remain the main drivers traders watch for AAPL.', category: 'Direct', datetime: Date.now() / 1000 },
    { headline: 'Consumer spending and US dollar moves can affect mega-cap hardware margins', summary: 'A stronger dollar or weaker discretionary spending can pressure international revenue and product demand.', category: 'Indirect', datetime: Date.now() / 1000 },
  ],
  MSFT: [
    { headline: 'Microsoft cloud growth and AI spending remain key valuation drivers', summary: 'Azure growth, enterprise AI adoption, and margin control are the main signals for MSFT price action.', category: 'Direct', datetime: Date.now() / 1000 },
    { headline: 'Enterprise software budgets can shift with rates and macro confidence', summary: 'Higher rates or slower corporate spending can reduce software multiples even when fundamentals are stable.', category: 'Indirect', datetime: Date.now() / 1000 },
  ],
  NVDA: [
    { headline: 'NVIDIA AI chip demand keeps semiconductors highly sensitive to data-center capex', summary: 'GPU supply, hyperscaler spending, and export restrictions are direct catalysts for NVDA volatility.', category: 'Direct', datetime: Date.now() / 1000 },
    { headline: 'Semiconductor cycle, Taiwan supply chain, and rate expectations can move AI leaders', summary: 'Even without company news, chip-sector demand and geopolitical headlines can affect NVDA price.', category: 'Indirect', datetime: Date.now() / 1000 },
  ],
  TSLA: [
    { headline: 'Tesla deliveries, margins, and pricing updates remain the direct price catalysts', summary: 'Vehicle delivery trends, price cuts, and autonomous-driving progress are the main TSLA drivers.', category: 'Direct', datetime: Date.now() / 1000 },
    { headline: 'EV incentives, battery costs, and China competition can indirectly pressure Tesla', summary: 'Policy shifts and competitive pricing in EV markets can move TSLA even before company results.', category: 'Indirect', datetime: Date.now() / 1000 },
  ],
  AMZN: [
    { headline: 'Amazon retail margins and AWS growth guide investor expectations', summary: 'AWS acceleration, ad revenue, and retail operating leverage are the direct catalysts for AMZN.', category: 'Direct', datetime: Date.now() / 1000 },
    { headline: 'Consumer demand, logistics costs, and cloud budget trends influence Amazon indirectly', summary: 'Macro spending and enterprise cloud demand can alter market expectations for AMZN revenue growth.', category: 'Indirect', datetime: Date.now() / 1000 },
  ],
  GOOGL: [
    { headline: 'Alphabet ad trends and AI search investment remain central to valuation', summary: 'Search growth, cloud traction, and AI capex efficiency are direct drivers for GOOGL.', category: 'Direct', datetime: Date.now() / 1000 },
    { headline: 'Digital ad budgets and regulatory headlines can affect Alphabet multiples', summary: 'Ad-cycle weakness or antitrust pressure can move GOOGL even when product metrics remain solid.', category: 'Indirect', datetime: Date.now() / 1000 },
  ],
  META: [
    { headline: 'Meta ad growth, engagement, and AI monetization drive price expectations', summary: 'Reels monetization, ad pricing, and AI infrastructure spend are key direct factors for META.', category: 'Direct', datetime: Date.now() / 1000 },
    { headline: 'Privacy regulation and digital ad budget shifts can indirectly move Meta', summary: 'Platform policy changes and macro ad demand influence META sentiment and valuation multiples.', category: 'Indirect', datetime: Date.now() / 1000 },
  ],
  JPM: [
    { headline: 'JPMorgan net interest income, credit quality, and trading revenue are direct drivers', summary: 'Bank earnings are sensitive to loan growth, deposit costs, credit losses, and capital markets activity.', category: 'Direct', datetime: Date.now() / 1000 },
    { headline: 'Fed policy, yield curve moves, and recession risk can indirectly affect JPMorgan', summary: 'Rates and credit-cycle expectations can move JPM even before company-specific news appears.', category: 'Indirect', datetime: Date.now() / 1000 },
  ],
  SPCX: [
    { headline: 'SPCX remains sensitive to SPAC issuance, deal activity, and risk appetite', summary: 'SPAC ETF performance depends on new issue demand, merger quality, liquidity, and broader speculative sentiment.', category: 'Direct', datetime: Date.now() / 1000 },
    { headline: 'Higher rates and tighter capital markets can indirectly pressure SPAC valuations', summary: 'When investors demand safer yield or capital markets slow, SPAC-related funds can see weaker inflows and lower multiples.', category: 'Indirect', datetime: Date.now() / 1000 },
  ],
};

function createPoint(stock, index, priorPrice = stock.base) {
  const wave = Math.sin(index / (5.5 + stock.volatility)) * stock.volatility;
  const drift = Math.cos(index / 13) * stock.volatility * 0.55;
  const noise = (Math.random() - 0.47) * stock.volatility * 1.25;
  const price = Math.max(4, priorPrice + wave * 0.18 + drift * 0.14 + noise);
  return {
    symbol: stock.symbol,
    price: Number(price.toFixed(2)),
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    volume: Math.round((900000 + Math.random() * 4200000) * stock.volatility),
  };
}

function seedMarket() {
  const prices = {};
  const history = {};
  const previousCloses = {};

  STOCKS.forEach((stock) => {
    previousCloses[stock.symbol] = stock.base;
    history[stock.symbol] = Array.from({ length: 36 }).reduce((points, _, index) => {
      const prior = points[index - 1]?.price ?? stock.base;
      points.push(createPoint(stock, index, prior));
      return points;
    }, []);
    prices[stock.symbol] = history[stock.symbol].at(-1);
  });

  return { prices, history, previousCloses };
}

function scoreSignal(points) {
  const first = points[0]?.price ?? 0;
  const last = points.at(-1)?.price ?? first;
  const mid = points[Math.floor(points.length / 2)]?.price ?? first;
  const shortAvg = average(points.slice(-8).map((point) => point.price));
  const longAvg = average(points.slice(-24).map((point) => point.price));
  const momentum = first ? ((last - first) / first) * 100 : 0;
  const acceleration = mid ? ((last - mid) / mid) * 100 : 0;
  const spread = shortAvg - longAvg;
  const volatility = average(points.slice(-12).map((point, index, list) => {
    if (!index) return 0;
    return Math.abs(point.price - list[index - 1].price);
  }));
  const score = Math.round(50 + momentum * 4.2 + acceleration * 3 + spread * 1.4 - volatility * 1.8);
  const bounded = Math.max(0, Math.min(100, score));

  if (bounded >= 68) return { label: 'Buy', tone: 'buy', confidence: bounded, reason: 'Positive trend, rising short average, controlled volatility.' };
  if (bounded <= 38) return { label: 'Reduce', tone: 'sell', confidence: 100 - bounded, reason: 'Momentum is fading and downside variance is elevated.' };
  return { label: 'Watch', tone: 'hold', confidence: Math.abs(50 - bounded) + 45, reason: 'Mixed trend. Wait for stronger confirmation before adding size.' };
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function isoDate(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

function normalizeNews(item, category) {
  return {
    id: item.id ?? `${category}-${item.datetime}-${item.headline}`,
    headline: item.headline || 'Market update',
    summary: item.summary || item.headline || '',
    source: item.source || 'Market feed',
    url: item.url || '',
    datetime: item.datetime || Math.floor(Date.now() / 1000),
    category,
  };
}

function analyzeNewsItem(item, stock) {
  const text = `${item.headline} ${item.summary}`.toLowerCase();
  const positiveHits = POSITIVE_NEWS_TERMS.filter((term) => text.includes(term));
  const negativeHits = NEGATIVE_NEWS_TERMS.filter((term) => text.includes(term));
  const directHit = text.includes(stock.symbol.toLowerCase()) || text.includes(stock.name.toLowerCase());
  const directWeight = item.category === 'Direct' || directHit ? 1.2 : 0.85;
  const score = Math.round((positiveHits.length - negativeHits.length) * 22 * directWeight);
  const bounded = Math.max(-100, Math.min(100, score));
  const tone = bounded > 12 ? 'bullish' : bounded < -12 ? 'bearish' : 'neutral';
  const reason = buildNewsReason(tone, item.category, positiveHits, negativeHits, stock);

  return {
    ...item,
    impactScore: bounded,
    impactTone: tone,
    impactReason: reason,
  };
}

function buildNewsReason(tone, category, positiveHits, negativeHits, stock) {
  const scope = category === 'Direct' ? `${stock.symbol} direct catalyst` : `${stock.sector} / macro read-through`;
  if (tone === 'bullish') {
    return `${scope}: positive terms detected around ${positiveHits.slice(0, 2).join(', ') || 'growth'}.`;
  }
  if (tone === 'bearish') {
    return `${scope}: risk terms detected around ${negativeHits.slice(0, 2).join(', ') || 'pressure'}.`;
  }
  return `${scope}: mixed headline. Use price/volume confirmation before acting.`;
}

function translateNewsText(text) {
  if (!text) return '';
  return THAI_NEWS_TERMS.reduce((output, [english, thai]) => {
    return output.replace(new RegExp(`\\b${english.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'), thai);
  }, text);
}

function extractThaiDrivers(item, stock) {
  const text = `${item.headline} ${item.summary}`.toLowerCase();
  const drivers = [];

  if (text.includes(stock.symbol.toLowerCase()) || text.includes(stock.name.toLowerCase())) {
    drivers.push(`มีการกล่าวถึง ${stock.symbol} หรือบริษัทโดยตรง`);
  }
  if (text.includes('fed') || text.includes('federal reserve') || text.includes('rate') || text.includes('yield')) {
    drivers.push('นโยบายดอกเบี้ยและ bond yield อาจกระทบ valuation ของหุ้นเติบโต');
  }
  if (text.includes('inflation') || text.includes('cpi') || text.includes('consumer price')) {
    drivers.push('เงินเฟ้ออาจเปลี่ยนคาดการณ์ดอกเบี้ยและ appetite ต่อสินทรัพย์เสี่ยง');
  }
  if (text.includes('valuation') || text.includes('multiple') || text.includes('expensive')) {
    drivers.push('ประเด็นมูลค่าประเมินอาจทำให้ตลาดระวังโอกาสปรับขึ้น หากราคาขึ้นมาแรงแล้ว');
  }
  if (text.includes('earnings') || text.includes('revenue') || text.includes('profit') || text.includes('margin')) {
    drivers.push('ตัวเลขรายได้ กำไร หรือ margin เป็นปัจจัยหลักต่อการปรับประมาณการราคา');
  }
  if (text.includes('ai') || text.includes('chip') || text.includes('semiconductor') || text.includes('data center')) {
    drivers.push('กระแส AI ชิป และ data center เป็นตัวเร่ง sentiment ของกลุ่มเทคโนโลยี');
  }
  if (text.includes('consumer') || text.includes('spending') || text.includes('demand')) {
    drivers.push('กำลังซื้อและ demand ของผู้บริโภคอาจส่งผลต่อรายได้ในรอบถัดไป');
  }
  if (text.includes('china') || text.includes('tariff') || text.includes('export')) {
    drivers.push('ประเด็นจีน ภาษี หรือข้อจำกัดส่งออกอาจเพิ่มความผันผวนของราคา');
  }
  if (text.includes('lawsuit') || text.includes('probe') || text.includes('regulation') || text.includes('antitrust')) {
    drivers.push('ความเสี่ยงด้านกฎหมายหรือ regulation อาจกด valuation multiple');
  }
  if (text.includes('upgrade') || text.includes('downgrade') || text.includes('analyst')) {
    drivers.push('มุมมองนักวิเคราะห์อาจเร่งแรงซื้อขายระยะสั้น');
  }
  if (text.includes('spac') || text.includes('new issue') || text.includes('deal') || text.includes('liquidity')) {
    drivers.push('กิจกรรม SPAC ดีลใหม่ และสภาพคล่องในตลาดทุนเป็นตัวขับเคลื่อนหลักของกองทุนนี้');
  }

  if (!drivers.length) {
    drivers.push(item.category === 'Direct'
      ? `ข่าวนี้เป็น catalyst เฉพาะของ ${stock.symbol} แต่ยังต้องดูราคาและ volume ยืนยัน`
      : `ข่าวนี้เป็นปัจจัยตลาดที่อาจส่งผลทางอ้อมต่อ ${stock.symbol}`);
  }

  return drivers.slice(0, 3);
}

function createThaiNewsHeadline(item, stock) {
  if (item.impactTone === 'bullish') {
    return `${stock.symbol}: ข่าวมีน้ำหนักเชิงบวกต่อ sentiment ระยะสั้น`;
  }
  if (item.impactTone === 'bearish') {
    return `${stock.symbol}: ข่าวมีความเสี่ยงกดดันราคา`;
  }
  return `${stock.symbol}: ข่าวยังเป็นกลาง ต้องรอการยืนยันจากกราฟ`;
}

function createThaiNewsSummary(item, stock) {
  const drivers = extractThaiDrivers(item, stock);
  const direction = item.impactTone === 'bullish'
    ? 'ผลกระทบเบื้องต้นเอนเอียงไปทางบวก หากราคายืนเหนือแนวรับและมีปริมาณซื้อขายสนับสนุน'
    : item.impactTone === 'bearish'
      ? 'ผลกระทบเบื้องต้นเอนเอียงไปทางลบ ควรระวังแรงขายหรือการหลุดแนวรับ'
      : 'ผลกระทบยังไม่ชัดเจน ควรใช้ร่วมกับแนวโน้ม ปริมาณซื้อขาย และระดับราคาสำคัญ';

  return `${drivers.join(' / ')}. ${direction}.`;
}

function localizeTone(tone, language) {
  if (language !== 'th') return tone;
  if (tone === 'bullish') return 'บวก';
  if (tone === 'bearish') return 'ลบ';
  return 'กลาง';
}

function localizeCategory(category, language) {
  if (language !== 'th') return category;
  return category === 'Direct' ? 'ผลโดยตรง' : 'ผลทางอ้อม';
}

function localizeNewsItem(item, stock, language) {
  if (language !== 'th') {
    return {
      headline: item.headline,
      summary: item.summary,
      reason: item.impactReason,
      tone: item.impactTone,
      category: item.category,
    };
  }

  const scope = item.category === 'Direct'
    ? `เป็นปัจจัยที่กระทบ ${stock.symbol} โดยตรง`
    : `เป็นปัจจัยทางอ้อมผ่านกลุ่ม ${stock.sector} หรือภาวะตลาด`;
  const direction = item.impactTone === 'bullish'
    ? 'น้ำหนักข่าวเป็นบวกต่อ sentiment ระยะสั้น'
    : item.impactTone === 'bearish'
      ? 'น้ำหนักข่าวเป็นลบและอาจเพิ่มแรงกดดันต่อราคา'
      : 'น้ำหนักข่าวยังผสมกัน ควรรอการยืนยันจากพฤติกรรมราคาและปริมาณซื้อขาย';

  return {
    headline: createThaiNewsHeadline(item, stock),
    summary: createThaiNewsSummary(item, stock),
    reason: `${scope}: ${direction}.`,
    original: translateNewsText(item.headline),
    tone: localizeTone(item.impactTone, language),
    category: localizeCategory(item.category, language),
  };
}

function useStockNews(symbol) {
  const token = import.meta.env.VITE_FINNHUB_TOKEN;
  const [state, setState] = useState({ loading: true, items: [], source: 'fallback analysis' });

  useEffect(() => {
    const stock = STOCKS.find((item) => item.symbol === symbol);
    if (!stock) return undefined;

    const fallback = (FALLBACK_NEWS[symbol] ?? []).map((item) => analyzeNewsItem(normalizeNews(item, item.category), stock));

    if (!token) {
      setState({ loading: false, items: fallback, source: 'fallback analysis' });
      return undefined;
    }

    const controller = new AbortController();
    setState((current) => ({ ...current, loading: true }));

    const from = isoDate(7);
    const to = isoDate(0);
    Promise.allSettled([
      fetch(`https://finnhub.io/api/v1/company-news?symbol=${symbol}&from=${from}&to=${to}&token=${token}`, {
        signal: controller.signal,
      }).then((response) => response.ok ? response.json() : []),
      fetch(`https://finnhub.io/api/v1/news?category=general&token=${token}`, {
        signal: controller.signal,
      }).then((response) => response.ok ? response.json() : []),
    ]).then(([companyResult, marketResult]) => {
      const companyNews = companyResult.status === 'fulfilled' ? companyResult.value : [];
      const marketNews = marketResult.status === 'fulfilled' ? marketResult.value : [];
      const direct = companyNews.slice(0, 5).map((item) => normalizeNews(item, 'Direct'));
      const indirect = marketNews
        .filter((item) => {
          const text = `${item.headline ?? ''} ${item.summary ?? ''}`.toLowerCase();
          return text.includes(stock.sector.toLowerCase().split(' ')[0])
            || text.includes('fed')
            || text.includes('inflation')
            || text.includes('rates')
            || text.includes('market')
            || text.includes('ai')
            || text.includes('chip')
            || text.includes('consumer');
        })
        .slice(0, 4)
        .map((item) => normalizeNews(item, 'Indirect'));
      const items = [...direct, ...indirect].slice(0, 7).map((item) => analyzeNewsItem(item, stock));

      setState({
        loading: false,
        items: items.length ? items : fallback,
        source: items.length ? 'Finnhub news' : 'fallback analysis',
      });
    }).catch(() => {
      if (!controller.signal.aborted) {
        setState({ loading: false, items: fallback, source: 'fallback analysis' });
      }
    });

    return () => controller.abort();
  }, [symbol, token]);

  return state;
}

function useMarketFeed() {
  const [state, setState] = useState(seedMarket);
  const [connected, setConnected] = useState(false);
  const token = import.meta.env.VITE_FINNHUB_TOKEN;

  useEffect(() => {
    if (!token) return undefined;

    const controller = new AbortController();
    Promise.allSettled(
      STOCKS.map(async (stock) => {
        const response = await fetch(`https://finnhub.io/api/v1/quote?symbol=${stock.symbol}&token=${token}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Quote request failed for ${stock.symbol}`);
        const quote = await response.json();
        return { stock, quote };
      }),
    ).then((results) => {
      setState((current) => {
        const nextPrices = { ...current.prices };
        const nextHistory = { ...current.history };
        const nextPreviousCloses = { ...current.previousCloses };

        results.forEach((result) => {
          if (result.status !== 'fulfilled') return;
          const { stock, quote } = result.value;
          if (Number.isFinite(quote.pc) && quote.pc > 0) {
            nextPreviousCloses[stock.symbol] = Number(quote.pc);
          }
          if (Number.isFinite(quote.c) && quote.c > 0) {
            const point = {
              symbol: stock.symbol,
              price: Number(quote.c.toFixed(2)),
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
              volume: nextPrices[stock.symbol]?.volume ?? 0,
            };
            nextPrices[stock.symbol] = point;
            nextHistory[stock.symbol] = [...(nextHistory[stock.symbol] ?? []).slice(-47), point];
          }
        });

        return { prices: nextPrices, history: nextHistory, previousCloses: nextPreviousCloses };
      });
    }).catch(() => {
      if (!controller.signal.aborted) {
        setState((current) => current);
      }
    });

    return () => controller.abort();
  }, [token]);

  useEffect(() => {
    if (!token) {
      setConnected(true);
      let tick = 36;
      const interval = window.setInterval(() => {
        setState((current) => {
          const nextPrices = { ...current.prices };
          const nextHistory = { ...current.history };
          STOCKS.forEach((stock) => {
            const prior = nextPrices[stock.symbol]?.price ?? stock.base;
            const point = createPoint(stock, tick, prior);
            nextPrices[stock.symbol] = point;
            nextHistory[stock.symbol] = [...nextHistory[stock.symbol].slice(-47), point];
          });
          tick += 1;
          return { prices: nextPrices, history: nextHistory, previousCloses: current.previousCloses };
        });
      }, 1400);

      return () => window.clearInterval(interval);
    }

    const socket = new WebSocket(`wss://ws.finnhub.io?token=${token}`);
    socket.addEventListener('open', () => {
      setConnected(true);
      STOCKS.forEach((stock) => socket.send(JSON.stringify({ type: 'subscribe', symbol: stock.symbol })));
    });
    socket.addEventListener('close', () => setConnected(false));
    socket.addEventListener('error', () => setConnected(false));
    socket.addEventListener('message', (event) => {
      const payload = JSON.parse(event.data);
      if (!payload.data) return;
      setState((current) => {
        const nextPrices = { ...current.prices };
        const nextHistory = { ...current.history };
        payload.data.forEach((trade) => {
          const stock = STOCKS.find((item) => item.symbol === trade.s);
          if (!stock) return;
          const point = {
            symbol: stock.symbol,
            price: Number(trade.p.toFixed(2)),
            time: new Date(trade.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            volume: Math.round(trade.v || nextPrices[stock.symbol]?.volume || 0),
          };
          nextPrices[stock.symbol] = point;
          nextHistory[stock.symbol] = [...(nextHistory[stock.symbol] ?? []).slice(-47), point];
        });
        return { prices: nextPrices, history: nextHistory, previousCloses: current.previousCloses };
      });
    });

    return () => {
      STOCKS.forEach((stock) => socket.readyState === 1 && socket.send(JSON.stringify({ type: 'unsubscribe', symbol: stock.symbol })));
      socket.close();
    };
  }, [token]);

  return { ...state, connected, mode: token ? 'Finnhub websocket' : 'simulated realtime stream' };
}

function App() {
  const { prices, history, previousCloses = {}, connected, mode } = useMarketFeed();
  const [selectedSymbol, setSelectedSymbol] = useState('NVDA');
  const [portfolio, setPortfolio] = useState(INITIAL_PORTFOLIO);
  const [draft, setDraft] = useState({ symbol: 'AMZN', shares: 5, avgCost: 170 });
  const [newsLanguage, setNewsLanguage] = useState('en');
  const news = useStockNews(selectedSymbol);

  const selectedStock = STOCKS.find((stock) => stock.symbol === selectedSymbol);
  const selectedHistory = history[selectedSymbol] ?? [];
  const signals = useMemo(() => {
    return STOCKS.map((stock) => {
      const price = prices[stock.symbol]?.price ?? stock.base;
      const previousClose = previousCloses[stock.symbol] ?? stock.base;
      return {
        ...stock,
        price,
        previousClose,
        signal: scoreSignal(history[stock.symbol] ?? []),
        change: percentageChange(price, previousClose),
      };
    }).sort((a, b) => b.signal.confidence - a.signal.confidence);
  }, [history, previousCloses, prices]);

  const portfolioRows = useMemo(() => {
    return portfolio.map((position) => {
      const stock = STOCKS.find((item) => item.symbol === position.symbol);
      const price = prices[position.symbol]?.price ?? stock?.base ?? 0;
      const previousClose = previousCloses[position.symbol] ?? stock?.base ?? price;
      const value = price * Number(position.shares);
      const cost = Number(position.avgCost) * Number(position.shares);
      const dayPnl = (price - previousClose) * Number(position.shares);
      return {
        ...position,
        name: stock?.name ?? position.symbol,
        price,
        previousClose,
        value,
        dayPnl,
        pnl: value - cost,
        pnlPercent: cost ? ((value - cost) / cost) * 100 : 0,
      };
    });
  }, [portfolio, previousCloses, prices]);

  const totalValue = portfolioRows.reduce((sum, row) => sum + row.value, 0);
  const totalCost = portfolioRows.reduce((sum, row) => sum + Number(row.avgCost) * Number(row.shares), 0);
  const totalPnl = totalValue - totalCost;
  const dayPnl = portfolioRows.reduce((sum, row) => sum + row.dayPnl, 0);
  const previousPortfolioValue = totalValue - dayPnl;
  const dayPnlPercent = previousPortfolioValue ? (dayPnl / previousPortfolioValue) * 100 : 0;
  const bestSignal = signals[0];
  const marketBreadth = signals.filter((row) => row.change >= 0).length;
  const newsSummary = summarizeNewsImpact(news.items, newsLanguage);

  function addPosition(event) {
    event.preventDefault();
    setPortfolio((current) => {
      const existing = current.find((item) => item.symbol === draft.symbol);
      if (existing) {
        return current.map((item) => item.symbol === draft.symbol ? {
          ...item,
          shares: Number(item.shares) + Number(draft.shares),
          avgCost: Number(draft.avgCost),
        } : item);
      }
      return [...current, { symbol: draft.symbol, shares: Number(draft.shares), avgCost: Number(draft.avgCost) }];
    });
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand">
          <CircleDollarSign aria-hidden="true" />
          <div>
            <strong>Trading Port</strong>
            <span>US stock dashboard</span>
          </div>
        </div>

        <nav className="nav">
          <a href="#dashboard"><BarChart3 aria-hidden="true" /> Dashboard</a>
          <a href="#signals"><BrainCircuit aria-hidden="true" /> AI Signals</a>
          <a href="#news"><Newspaper aria-hidden="true" /> News</a>
          <a href="#portfolio"><BriefcaseBusiness aria-hidden="true" /> My Port</a>
        </nav>

        <div className="feed-status">
          {connected ? <Wifi aria-hidden="true" /> : <WifiOff aria-hidden="true" />}
          <div>
            <strong>{connected ? 'Live feed active' : 'Feed offline'}</strong>
            <span>{mode}</span>
          </div>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p>Dashboard Stock US</p>
            <h1>Realtime portfolio command center</h1>
          </div>
          <label className="select-wrap">
            <LineChart aria-hidden="true" />
            <select value={selectedSymbol} onChange={(event) => setSelectedSymbol(event.target.value)}>
              {STOCKS.map((stock) => <option key={stock.symbol} value={stock.symbol}>{stock.symbol} - {stock.name}</option>)}
            </select>
            <ChevronDown aria-hidden="true" />
          </label>
        </header>

        <section id="dashboard" className="metrics-grid">
          <Metric icon={BriefcaseBusiness} label="Portfolio value" value={usd.format(totalValue)} delta={`${formatPercent(totalCost ? (totalPnl / totalCost) * 100 : 0)} unrealized`} tone={totalPnl >= 0 ? 'positive' : 'negative'} />
          <Metric icon={Activity} label="Day P/L" value={usd.format(dayPnl)} delta={`${formatPercent(dayPnlPercent)} vs prev close`} tone={dayPnl >= 0 ? 'positive' : 'negative'} />
          <Metric icon={Radar} label="Market breadth" value={`${marketBreadth}/${STOCKS.length}`} delta="stocks trending up" tone="neutral" />
          <Metric icon={Sparkles} label="Top signal" value={`${bestSignal.symbol} ${bestSignal.signal.label}`} delta={`${bestSignal.signal.confidence}% confidence`} tone={bestSignal.signal.tone} />
        </section>

        <section className="dashboard-layout">
          <article className="chart-panel">
            <div className="panel-head">
              <div>
                <p>{selectedStock.sector}</p>
                <h2>{selectedStock.name} ({selectedSymbol})</h2>
              </div>
              <PricePill change={percentageChange(prices[selectedSymbol]?.price ?? selectedStock.base, previousCloses[selectedSymbol] ?? selectedStock.base)} price={prices[selectedSymbol]?.price ?? selectedStock.base} />
            </div>
            <div className="main-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={selectedHistory}>
                  <defs>
                    <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16a34a" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d7dde8" />
                  <XAxis dataKey="time" minTickGap={28} tick={{ fill: '#657083', fontSize: 12 }} />
                  <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fill: '#657083', fontSize: 12 }} width={52} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="price" stroke="#15803d" strokeWidth={3} fill="url(#priceGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article id="signals" className="signals-panel">
            <div className="panel-head compact">
              <div>
                <p>AI signal tool</p>
                <h2>Trend analysis</h2>
              </div>
              <BrainCircuit aria-hidden="true" />
            </div>
            <div className="signal-list">
              {signals.slice(0, 5).map((row) => (
                <button className="signal-row" key={row.symbol} onClick={() => setSelectedSymbol(row.symbol)}>
                  <span className="ticker">{row.symbol}</span>
                  <span className={`signal ${row.signal.tone}`}>{row.signal.label}</span>
                  <span className={row.change >= 0 ? 'up' : 'down'}>{formatPercent(row.change)}</span>
                </button>
              ))}
            </div>
            <div className="analysis-box">
              <strong>{selectedSymbol} analysis</strong>
              <p>{scoreSignal(selectedHistory).reason}</p>
            </div>
          </article>
        </section>

        <section id="news" className="news-panel">
          <div className="panel-head">
            <div>
              <p>{newsLanguage === 'th' ? 'วิเคราะห์ผลกระทบข่าว' : 'News impact analysis'}</p>
              <h2>{newsLanguage === 'th' ? `${selectedSymbol} ปัจจัยข่าวที่กระทบราคา` : `${selectedSymbol} price catalysts`}</h2>
            </div>
            <div className="news-actions">
              <div className="language-toggle" aria-label="News language">
                <button type="button" className={newsLanguage === 'en' ? 'active' : ''} onClick={() => setNewsLanguage('en')} aria-pressed={newsLanguage === 'en'}>English</button>
                <button type="button" className={newsLanguage === 'th' ? 'active' : ''} onClick={() => setNewsLanguage('th')} aria-pressed={newsLanguage === 'th'}>ไทย</button>
              </div>
              <div className={`news-score ${newsSummary.tone}`}>
                <Newspaper aria-hidden="true" />
                <span>{news.loading ? (newsLanguage === 'th' ? 'กำลังโหลด' : 'Loading') : newsSummary.label}</span>
              </div>
            </div>
          </div>
          <div className="news-summary">
            <strong>{newsSummary.headline}</strong>
            <span>{news.source} · {newsLanguage === 'th' ? 'สแกนปัจจัยข่าวทั้งผลโดยตรงและผลทางอ้อม' : 'Direct and indirect catalyst scan'}</span>
          </div>
          <div className="news-list">
            {news.items.map((item) => {
              const localized = localizeNewsItem(item, selectedStock, newsLanguage);
              return (
                <a className="news-item" href={item.url || '#news'} target={item.url ? '_blank' : undefined} rel="noreferrer" key={item.id}>
                  <div className="news-item-head">
                    <span className={`impact-chip ${item.impactTone}`}>{localized.tone}</span>
                    <span className="scope-chip">{localized.category}</span>
                    <time>{dateFmt.format(new Date(item.datetime * 1000))}</time>
                  </div>
                  <strong>{localized.headline}</strong>
                  <p>{localized.summary}</p>
                  {localized.original && (
                    <span className="original-headline">ต้นฉบับ: {localized.original}</span>
                  )}
                  <small>
                    {localized.reason}
                    {item.url && <ExternalLink aria-hidden="true" />}
                  </small>
                </a>
              );
            })}
          </div>
        </section>

        <section id="portfolio" className="portfolio-layout">
          <article className="portfolio-panel">
            <div className="panel-head">
              <div>
                <p>Create my port</p>
                <h2>Positions</h2>
              </div>
              <PieChart aria-hidden="true" />
            </div>
            <div className="positions-table">
              <div className="table-row table-head">
                <span>Stock</span>
                <span>Shares</span>
                <span>Market value</span>
                <span>P/L</span>
              </div>
              {!portfolioRows.length && (
                <div className="empty-state">
                  <BriefcaseBusiness aria-hidden="true" />
                  <strong>No positions yet</strong>
                  <span>Add a stock below to build your trading port.</span>
                </div>
              )}
              {portfolioRows.map((row) => (
                <div className="table-row" key={row.symbol}>
                  <span><strong>{row.symbol}</strong><small>{row.name}</small></span>
                  <span>{nf.format(row.shares)}</span>
                  <span>{usd.format(row.value)}</span>
                  <span className={row.pnl >= 0 ? 'up' : 'down'}>{usd.format(row.pnl)} <small>{formatPercent(row.pnlPercent)}</small></span>
                </div>
              ))}
            </div>
          </article>

          <article className="allocation-panel">
            <div className="donut">
              {portfolioRows.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie data={portfolioRows} dataKey="value" nameKey="symbol" innerRadius={58} outerRadius={86} paddingAngle={3}>
                      {portfolioRows.map((row, index) => <Cell key={row.symbol} fill={['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed'][index % 5]} />)}
                    </Pie>
                    <Tooltip formatter={(value) => usd.format(value)} />
                  </RePieChart>
                </ResponsiveContainer>
              ) : (
                <div className="donut-empty">
                  <PieChart aria-hidden="true" />
                  <span>Allocation appears after your first position.</span>
                </div>
              )}
            </div>

            <form className="add-form" onSubmit={addPosition}>
              <h3>Add position</h3>
              <label>
                Symbol
                <select value={draft.symbol} onChange={(event) => setDraft({ ...draft, symbol: event.target.value })}>
                  {STOCKS.map((stock) => <option key={stock.symbol} value={stock.symbol}>{stock.symbol}</option>)}
                </select>
              </label>
              <label>
                Shares
                <input type="number" min="0.01" step="0.01" value={draft.shares} onChange={(event) => setDraft({ ...draft, shares: event.target.value })} />
              </label>
              <label>
                Average cost
                <input type="number" min="0.01" step="0.01" value={draft.avgCost} onChange={(event) => setDraft({ ...draft, avgCost: event.target.value })} />
              </label>
              <button type="submit"><Plus aria-hidden="true" /> Add to port</button>
            </form>
          </article>
        </section>

        <section className="market-grid">
          <div className="panel-head market-head">
            <div>
              <p>Recommendation scanner</p>
              <h2>US watchlist</h2>
            </div>
            <ShieldAlert aria-hidden="true" />
          </div>
          {signals.map((row) => (
            <article className="stock-card" key={row.symbol} onClick={() => setSelectedSymbol(row.symbol)}>
              <div>
                <strong>{row.symbol}</strong>
                <span>{row.name}</span>
              </div>
              <MiniChart data={history[row.symbol] ?? []} positive={row.change >= 0} />
              <div className="stock-card-foot">
                <span>{usd.format(row.price)}</span>
                <span className={row.change >= 0 ? 'up' : 'down'}>
                  {row.change >= 0 ? <TrendingUp aria-hidden="true" /> : <TrendingDown aria-hidden="true" />}
                  {formatPercent(row.change)}
                </span>
              </div>
            </article>
          ))}
        </section>
      </section>
    </main>
  );
}

function Metric({ icon: Icon, label, value, delta, tone }) {
  return (
    <article className={`metric ${tone}`}>
      <Icon aria-hidden="true" />
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{delta}</small>
    </article>
  );
}

function PricePill({ price, change }) {
  return (
    <div className={`price-pill ${change >= 0 ? 'up' : 'down'}`}>
      <strong>{usd.format(price)}</strong>
      <span>{formatPercent(change)}</span>
    </div>
  );
}

function MiniChart({ data, positive }) {
  return (
    <div className="mini-chart">
      <ResponsiveContainer width="100%" height="100%">
        <ReLineChart data={data.slice(-18)}>
          <Line type="monotone" dataKey="price" stroke={positive ? '#16a34a' : '#dc2626'} strokeWidth={2} dot={false} />
        </ReLineChart>
      </ResponsiveContainer>
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="tooltip">
      <span>{label}</span>
      <strong>{usd.format(payload[0].value)}</strong>
    </div>
  );
}

function summarizeNewsImpact(items, language = 'en') {
  if (!items.length) {
    return {
      tone: 'neutral',
      label: language === 'th' ? 'ยังไม่มีสัญญาณ' : 'No signal',
      headline: language === 'th' ? 'ยังไม่พบข่าวที่เป็น catalyst ชัดเจน' : 'No news catalyst found yet.',
    };
  }

  const averageScore = Math.round(average(items.map((item) => item.impactScore)));
  if (averageScore > 12) {
    return {
      tone: 'bullish',
      label: language === 'th' ? `บวก ${averageScore}` : `Bullish ${averageScore}`,
      headline: language === 'th'
        ? 'กระแสข่าวเอนเอียงเป็นบวกต่อ sentiment ระยะสั้น'
        : 'News flow leans positive for near-term sentiment.',
    };
  }
  if (averageScore < -12) {
    return {
      tone: 'bearish',
      label: language === 'th' ? `ลบ ${averageScore}` : `Bearish ${averageScore}`,
      headline: language === 'th'
        ? 'กระแสข่าวมีแรงกดดันหรือปัจจัยเสี่ยงต่อราคา'
        : 'News flow shows downside pressure or risk catalysts.',
    };
  }
  return {
    tone: 'neutral',
    label: language === 'th' ? `กลาง ${averageScore}` : `Neutral ${averageScore}`,
      headline: language === 'th'
      ? 'กระแสข่าวยังผสมกัน ควรยืนยันด้วยพฤติกรรมราคาและปริมาณซื้อขาย'
      : 'News flow is mixed. Confirm with price action and volume.',
  };
}

function percentageChange(price, previousClose) {
  if (!previousClose) return 0;
  return ((price - previousClose) / previousClose) * 100;
}

function formatPercent(value) {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

createRoot(document.getElementById('root')).render(<App />);
