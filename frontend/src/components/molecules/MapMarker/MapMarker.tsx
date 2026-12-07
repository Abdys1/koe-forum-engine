import clsx from "clsx";
import Link from "next/link";

import * as styles from "./MapMarker.css";

type MapMarkerProps = {
    label: string,
    size?: keyof typeof styles.sizes
} & (
    | { href: string, onClick?: never }
    | { href?: never, onClick?: () => void }
);

export default function MapMarker({ label, size = "large", href, onClick }: MapMarkerProps) {
    const className = clsx(styles.marker, styles.sizes[size]);
    const content = <>
        <span className={styles.diamondPointer} aria-hidden="true"/>
        <span className={clsx(styles.label, styles.labelSizes[size])}>{label}</span>
    </>;

    if (href !== undefined) {
        return <Link href={href} className={className}>{content}</Link>;
    }

    return <button type="button" className={className} onClick={onClick}>{content}</button>;
}
