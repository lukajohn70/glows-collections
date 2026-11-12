import GlowsLogo from '@/Components/Brand/GlowsLogo';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-brand-cream-light/40 py-12 px-4 sm:px-6 lg:px-8">
            <div className="mb-6">
                <Link href="/" className="inline-block hover:opacity-95 transition">
                    <GlowsLogo size="lg" />
                </Link>
            </div>

            <div className="w-full overflow-hidden bg-white px-8 py-8 shadow-sm border border-brand-gold/30 rounded-2xl sm:max-w-md">
                {children}
            </div>
        </div>
    );
}
