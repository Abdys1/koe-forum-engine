import TextLink from "@/components/atoms/TextLink/TextLink";
import PanelHeading from "@/components/molecules/PanelHeading/PanelHeading";
import { formatShortDate } from "@/utils/dateFormat";

import * as styles from "./ActiveGames.css";

export interface ActiveGame {
    title: string,
    locationName: string,
    locationHref?: string,
    postCount: number,
    lastPostAt: string
}

type ActiveGamesProps = {
    games: ActiveGame[],
    className?: string
}

export default function ActiveGames({ games, className }: ActiveGamesProps) {
    return (
        <section className={className} aria-labelledby="character-games-title">
            <PanelHeading id="character-games-title" title="Futó játékai"/>
            {games.length > 0
                ? <ul className={styles.list}>
                    {games.map(game =>
                        <li key={`${game.locationName}/${game.title}`} className={styles.game}>
                            <span className={styles.title}>{game.title}</span>
                            <span className={styles.meta}>
                                {game.locationHref
                                    ? <TextLink href={game.locationHref}>{game.locationName}</TextLink>
                                    : game.locationName
                                }
                            </span>
                            <span className={styles.meta}>
                                {game.postCount} hozzászólás · utoljára{" "}
                                <time dateTime={game.lastPostAt}>{formatShortDate(game.lastPostAt)}</time>
                            </span>
                        </li>
                    )}
                  </ul>
                : <p className={styles.empty}>Jelenleg nincs futó játéka.</p>
            }
        </section>
    );
}
