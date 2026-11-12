import { HTMLAttributes } from 'react';

interface ApplicationLogoProps extends HTMLAttributes<HTMLImageElement> {
    iconOnly?: boolean;
}

export default function ApplicationLogo({
    iconOnly = false,
    className = '',
    ...props
}: ApplicationLogoProps) {
    const src = iconOnly ? "/images/icon-sm.png" : "/images/full-logo-sm.png";

    return (
        <img
            src={src}
            alt={iconOnly ? "Glows Collections Icon" : "Glows Collections Logo"}
            {...props}
            className={`object-contain ${className || (iconOnly ? 'h-12 w-12' : 'h-20 w-auto')}`}
        />
    );
}
