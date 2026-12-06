'use client'

import Button from "@/components/atoms/Button/Button";
import TextLink from "@/components/atoms/TextLink/TextLink";
import { formatLongDate } from "@/utils/dateFormat";

import * as styles from "./CharacterActivityPanel.css";

export interface LastSeen {
    locationName: string,
    locationHref: string,
    at: string
}

type CharacterActivityPanelProps = {
    postCount: number,
    lastSeen?: LastSeen
}

const numberFormatter = new Intl.NumberFormat("hu-HU");

export default function CharacterActivityPanel({ postCount, lastSeen }: CharacterActivityPanelProps) {
    return (
        <section className={styles.panel} aria-label="Aktivitás">
            <Button href="#" variant="primary" size="small" icon="mail" title="Privát üzenet"/>
            <dl className={styles.stats}>
                <div className={styles.inlineStat}>
                    <dt className={styles.statLabel}>Összes hozzászólás:</dt>
                    <dd className={styles.statValue}>{numberFormatter.format(postCount)}</dd>
                </div>
                <div className={styles.stat}>
                    <dt className={styles.statLabel}>Legutóbb itt látták</dt>
                    {lastSeen
                        ? <>
                            <dd className={styles.statValue}>
                                <TextLink href={lastSeen.locationHref}>{lastSeen.locationName}</TextLink>
                            </dd>
                            <dd>
                                <time dateTime={lastSeen.at} className={styles.statMeta}>
                                    {formatLongDate(lastSeen.at)}
                                </time>
                            </dd>
                          </>
                        : <dd className={styles.statEmpty}>Még nem bukkant fel sehol</dd>
                    }
                </div>
            </dl>
            <Button href="#" variant="ghost" size="small" title="Hozzászólások megtekintése"/>
        </section>
    );
}
