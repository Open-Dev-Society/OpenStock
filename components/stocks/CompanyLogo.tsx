import logos from '@/data/company-logos.json';
import { cn } from '@/lib/utils';

type Logo = { file: string; source: string; plate: string };

const LOGOS: Record<string, Logo | undefined> = logos;

/** A company's self-hosted logo, or its initial. The name is shown beside it, so it is decorative. */
export default function CompanyLogo({ ticker, name, size = 32, className }: {
    ticker: string;
    name: string;
    size?: number;
    className?: string;
}) {
    const symbol = ticker.trim().toUpperCase();
    const logo = LOGOS[symbol] ?? LOGOS[symbol.replace(/-/g, '.')];
    const box = cn('inline-block shrink-0 overflow-hidden rounded-[6px]', className);
    const style = { width: size, height: size };

    if (!logo) {
        return (
            <span aria-hidden="true" className={cn(box, 'bg-white/10 text-center font-medium text-white/70')}
                style={{ ...style, lineHeight: `${size}px`, fontSize: Math.round(size * 0.45) }}>
                {(name.trim() || symbol).charAt(0).toUpperCase()}
            </span>
        );
    }

    return (
        // eslint-disable-next-line @next/next/no-img-element -- a few KB from our own domain, already sized
        <img src={`/logos/${logo.file}`} alt="" width={size} height={size} loading="lazy" decoding="async"
            className={cn(box, logo.plate === 'light' && 'bg-[#f4f2ec]')} style={style} />
    );
}
