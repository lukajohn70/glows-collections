import { HTMLAttributes } from 'react';

export default function ApplicationLogo(props: HTMLAttributes<HTMLImageElement>) {
    return (
        <img
            src="/images/logo-sm.png"
            alt="Glows Collections Logo"
            {...props}
            className={`h-16 w-16 object-contain ${props.className || ''}`}
        />
    );
}
