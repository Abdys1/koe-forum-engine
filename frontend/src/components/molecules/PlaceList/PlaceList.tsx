import Link from "next/link";
import { ReactNode } from "react";

import Icon from "@/components/atoms/Icon/Icon";
import TextLink from "@/components/atoms/TextLink/TextLink";
import PanelHeading from "@/components/molecules/PanelHeading/PanelHeading";

import * as styles from "./PlaceList.css";

export type PlaceListGroup = { id: number, name: string } & (
    | { places: { id: number, name: string, href: string }[], href?: never }
    | { href: string, places?: never }
);

type PlaceListProps = {
    title: string,
    groups: PlaceListGroup[],
    activeGroupId?: number,
    onSelectGroup: (groupId: number) => void,
    toolbar?: ReactNode
}

export default function PlaceList({ title, groups, activeGroupId, onSelectGroup, toolbar }: PlaceListProps) {
    return (
        <nav className={styles.list} aria-label={title}>
            <PanelHeading title={title}/>
            {toolbar}
            <ul className={styles.groups}>
                {groups.map(group => (
                    <li key={group.id} className={styles.group}>
                        {group.href !== undefined ? (
                            <Link href={group.href} className={styles.groupName}>{group.name}</Link>
                        ) : (
                            <button type="button" className={styles.groupName} aria-pressed={group.id === activeGroupId}
                                onClick={() => onSelectGroup(group.id)}>
                                {group.name}
                            </button>
                        )}
                        {group.places && group.places.length > 0 && (
                            <ul className={styles.places}>
                                {group.places.map(place => (
                                    <li key={place.id}>
                                        <TextLink href={place.href} variant="muted" className={styles.place}>
                                            <Icon name="place" className={styles.placeIcon}/>
                                            {place.name}
                                        </TextLink>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </li>
                ))}
            </ul>
        </nav>
    );
}
