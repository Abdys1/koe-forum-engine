import Image from "next/image";
import Link from "next/link";
import { MouseEvent } from "react";

import * as styles from "./Header.css";

export type HeaderViewProps = {
  showMapLink: boolean,
  isMapOpen: boolean,
  onCloseMap: () => void
}

export default function HeaderView({ showMapLink, isMapOpen, onCloseMap }: HeaderViewProps) {
  const mapLabel = isMapOpen ? "Térkép bezárása" : "Térkép";
  const handleMapClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isMapOpen) {
      event.preventDefault();
      onCloseMap();
    }
  };

  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
        <a href="/" className={styles.logo}>Gloamfall</a>
        <div className={styles.menu}>
          <a href="#" className={styles.menuItem}>Világ</a>
          <a href="#" className={styles.menuItem}>Karakteralkotás</a>
          <a href="/roleplay-area" className={styles.menuItem}>Játéktér</a>
          {showMapLink && (
            <Link href="/map" className={styles.mapBtn} aria-label={mapLabel} title={mapLabel}
              onClick={handleMapClick}>
              <Image
                src="/images/compass.png"
                alt="Térkép"
                width={100}
                height={100}
                className={styles.mapIcon}
              />
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
