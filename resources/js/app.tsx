import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { NotificationProvider } from '@/Contexts/NotificationContext';
import { WishlistProvider } from '@/Contexts/WishlistContext';

const appName = import.meta.env.VITE_APP_NAME || 'Glows Collections';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <NotificationProvider>
                <WishlistProvider>
                    <App {...props} />
                </WishlistProvider>
            </NotificationProvider>
        );
    },
    progress: {
        color: '#C5A059',
    },
});
