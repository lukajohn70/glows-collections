import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ['class'],
    future: {
        hoverOnlyWhenSupported: true,
    },
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
    ],

    theme: {
        extend: {
            colors: {
                border: 'hsl(var(--border))',
                input: 'hsl(var(--input))',
                ring: 'hsl(var(--ring))',
                background: 'hsl(var(--background))',
                foreground: 'hsl(var(--foreground))',
                brand: {
                    emerald: {
                        DEFAULT: '#0A5C36',
                        50: '#F0FDF4',
                        100: '#DCFCE7',
                        200: '#BBF7D0',
                        300: '#86EFAC',
                        400: '#4ADE80',
                        500: '#0A5C36', // Primary Brand Emerald
                        600: '#084C2C',
                        700: '#063B22',
                        800: '#05331E',
                        900: '#032113',
                        950: '#021A0E',
                    },
                    gold: {
                        DEFAULT: '#C5A059',
                        50: '#FDFCF7',
                        100: '#FBF8F0',
                        200: '#F5EEDC',
                        300: '#ECE0C0',
                        400: '#DFCFA0',
                        500: '#C5A059', // Secondary Brand Gold
                        600: '#B08B45',
                        700: '#8F6F33',
                        800: '#6F5425',
                        900: '#4E3A18',
                    },
                    cream: {
                        DEFAULT: '#FAF8F5',
                        light: '#FFFFFF',
                        dark: '#F0ECE4',
                    },
                    charcoal: {
                        DEFAULT: '#111827',
                        soft: '#1F2937',
                        muted: '#4B5563',
                    },
                },
                primary: {
                    DEFAULT: '#0A5C36',
                    foreground: '#FFFFFF',
                },
                secondary: {
                    DEFAULT: '#C5A059',
                    foreground: '#111827',
                },
                destructive: {
                    DEFAULT: '#E11D48',
                    foreground: '#FFFFFF',
                },
                muted: {
                    DEFAULT: '#F3F4F6',
                    foreground: '#6B7280',
                },
                accent: {
                    DEFAULT: '#F5EEDC',
                    foreground: '#6F5425',
                },
                popover: {
                    DEFAULT: '#FFFFFF',
                    foreground: '#111827',
                },
                card: {
                    DEFAULT: '#FFFFFF',
                    foreground: '#111827',
                },
            },
            fontFamily: {
                sans: ['"Plus Jakarta Sans"', 'Inter', ...defaultTheme.fontFamily.sans],
                serif: ['"Cormorant Garamond"', 'Playfair Display', 'Georgia', 'serif'],
            },
            borderRadius: {
                lg: 'var(--radius)',
                md: 'calc(var(--radius) - 2px)',
                sm: 'calc(var(--radius) - 4px)',
            },
            transitionTimingFunction: {
                'ease-out-expo': 'var(--ease-out)',
                'ease-in-out-expo': 'var(--ease-in-out)',
                drawer: 'var(--ease-drawer)',
            },
        },
    },

    plugins: [forms],
};
