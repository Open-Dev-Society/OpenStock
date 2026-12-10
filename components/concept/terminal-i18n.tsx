// Panel titles and function labels in the app's three languages. Data stays in English.
import type { Lang } from './store';

const EN = {
    chart: 'Chart', quote: 'Quote', watchlist: 'Watchlist', market: 'Market', heatmap: 'Heatmap', movers: 'Movers',
    news: 'AI news', wire: 'Market wire', sentiment: 'Sentiment', filings: 'SEC filings', alerts: 'Alerts',
    fullscreen: 'Fullscreen', language: 'Language', indicators: 'Indicators',
    overview: 'Overview', technicals: 'Technicals', financials: 'Financials', book: 'Order book',
    starred: 'Starred', gainers: 'Gainers', losers: 'Losers', quotes: 'Quotes',
    newAlert: 'New alert', create: 'Create', simulate: 'Simulate trigger', del: 'Delete', active: 'Active', triggered: 'Triggered',
    typeHint: 'Type a ticker anywhere with',
};
type Dict = typeof EN;

const PL: Dict = {
    chart: 'Wykres', quote: 'Notowanie', watchlist: 'Obserwowane', market: 'Rynek', heatmap: 'Mapa cieplna', movers: 'Największe zmiany',
    news: 'Wiadomości AI', wire: 'Serwis rynkowy', sentiment: 'Nastroje', filings: 'Raporty SEC', alerts: 'Alerty',
    fullscreen: 'Pełny ekran', language: 'Język', indicators: 'Wskaźniki',
    overview: 'Przegląd', technicals: 'Analiza techniczna', financials: 'Finanse', book: 'Arkusz zleceń',
    starred: 'Ulubione', gainers: 'Wzrosty', losers: 'Spadki', quotes: 'Notowania',
    newAlert: 'Nowy alert', create: 'Utwórz', simulate: 'Symuluj', del: 'Usuń', active: 'Aktywny', triggered: 'Wyzwolony',
    typeHint: 'Wpisz ticker w dowolnym miejscu:',
};

const AR: Dict = {
    chart: 'الرسم البياني', quote: 'السعر', watchlist: 'قائمة المتابعة', market: 'السوق', heatmap: 'الخريطة الحرارية', movers: 'الأكثر تحركاً',
    news: 'أخبار الذكاء الاصطناعي', wire: 'أخبار السوق', sentiment: 'المعنويات', filings: 'إفصاحات SEC', alerts: 'التنبيهات',
    fullscreen: 'ملء الشاشة', language: 'اللغة', indicators: 'المؤشرات',
    overview: 'نظرة عامة', technicals: 'التحليل الفني', financials: 'البيانات المالية', book: 'دفتر الأوامر',
    starred: 'المفضلة', gainers: 'الرابحون', losers: 'الخاسرون', quotes: 'الأسعار',
    newAlert: 'تنبيه جديد', create: 'إنشاء', simulate: 'محاكاة التفعيل', del: 'حذف', active: 'نشط', triggered: 'مُفعّل',
    typeHint: 'اكتب رمز السهم من أي مكان عبر',
};

export const DICT: Record<Lang, Dict> = { en: EN, pl: PL, ar: AR };
export type T = Dict;
