import type { Metadata } from 'next';
import ConceptApp from '@/components/concept/ConceptApp';
import './terminal.css';

// A design concept: not linked from the site and kept out of search
export const metadata: Metadata = {
    title: 'OpenStock Terminal · Concept',
    robots: { index: false, follow: false },
};

export default function ConceptPage() {
    return <ConceptApp />;
}
