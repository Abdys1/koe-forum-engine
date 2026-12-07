'use client'

import Image from "next/image";

import Eyebrow from "@/components/atoms/Eyebrow/Eyebrow";
import ActiveGames from "@/components/molecules/ActiveGames/ActiveGames";
import CharacterActivityPanel from "@/components/molecules/CharacterActivityPanel/CharacterActivityPanel";
import EditablePortrait from "@/components/molecules/EditablePortrait/EditablePortrait";
import EditableTextSection from "@/components/molecules/EditableTextSection/EditableTextSection";
import FollowToggle from "@/components/molecules/FollowToggle/FollowToggle";
import PanelHeading from "@/components/molecules/PanelHeading/PanelHeading";
import QuoteSection from "@/components/organisms/character/CharacterSheet/QuoteSection/QuoteSection";
import GearOverview from "@/components/organisms/equipment/GearOverview/GearOverview";
import { useCharacterDescription } from "@/features/character/hooks/useCharacterDescription";
import { useCharacterSheetDraft } from "@/features/character/hooks/useCharacterSheetDraft";
import { Character } from "@/features/character/model/character";
import { toActiveGameSummaries, toLastSeen } from "@/features/character/model/characterActivity";
import { APPEARANCE_MAX_LENGTH, APPEARANCE_MIN_LENGTH, CHARACTER_DESCRIPTION_MAX_LENGTH } from "@/features/character/model/characterDescription";
import { sexLabels } from "@/features/character/model/sex";
import { GearOverviewRoot } from "@/features/equipment/model/gearOverview";
import type { CharacterActivity } from "@/lib/api/posts/types";
import { visuallyHidden } from "@/styles/shared.css";

import * as styles from "./CharacterSheet.css";

type CharacterSheetProps = {
    character: Character,
    activity: CharacterActivity,
    gearOverview: GearOverviewRoot[],
    canEdit: boolean,
    canViewPrivate: boolean,
    canViewNotes: boolean
}

export default function CharacterSheet({ character, activity, gearOverview, canEdit, canViewPrivate, canViewNotes }: CharacterSheetProps) {
    const { description, saveDescription } = useCharacterDescription(character);
    const { imageUrl, changeImage, quote, setQuote } = useCharacterSheetDraft(character);

    return (
        <article className={styles.sheet} aria-labelledby="character-name">
            <div className={styles.backdrop} aria-hidden="true">
                <Image src={imageUrl} alt="" fill sizes="128px" quality={50} className={styles.backdropImg}/>
            </div>

            <header className={styles.hero}>
                <EditablePortrait imageAlt={character.name} imageUrl={imageUrl} canEdit={canEdit} onChangeImage={changeImage}/>

                <div className={styles.heroMain}>
                    <div className={styles.identity}>
                        <div className={styles.eyebrowRow}>
                            <Eyebrow>Karakterlap</Eyebrow>
                            <FollowToggle/>
                        </div>
                        <h1 id="character-name" className={styles.name}>{character.name}</h1>
                        <dl className={styles.traits}>
                            <div className={styles.trait}>
                                <dt className={visuallyHidden}>Faj</dt>
                                <dd className={styles.traitValue}>{character.raceName}</dd>
                            </div>
                            <div className={styles.trait}>
                                <dt className={visuallyHidden}>Nem</dt>
                                <dd className={styles.traitValue}>{sexLabels[character.sex]}</dd>
                            </div>
                        </dl>
                    </div>

                    <div className={styles.overview}>
                        <CharacterActivityPanel postCount={activity.postCount} lastSeen={toLastSeen(activity)}/>

                        <section className={styles.gear} aria-labelledby="character-gear-title">
                            <PanelHeading id="character-gear-title" title="Felszerelés"/>
                            <GearOverview roots={gearOverview} emptyText="Nincs felszerelés" variant="tinted"/>
                        </section>
                    </div>
                </div>
            </header>

            <div className={styles.divider} aria-hidden="true"/>

            <div className={styles.chronicle}>
                <div className={styles.story}>
                    <EditableTextSection title="Külső megjelenés" value={description.appearance} onSave={value => saveDescription("appearance", value)} canEdit={canEdit}
                        emptyText="Ennek a karakternek még nincs külső leírása. A játékterületen hozzászólás írásához külső jellemzés megadása szükséges."
                        editHint="A játékhoz minden karakternek szüksége van külső leírásra. Itt a lehetőség, hogy megteremtsd a karaktered kisugárzását! Fogalmazd meg néhány mondatban, mit láthat egy másik karakter, amikor elhalad mellette az utcán, vagy milyen benyomást tesz másokra első találkozáskor. Hangsúlyozd az ismertető jegyét, vagy épp azt, ha igyekszik elbújni mások árnyékában. (min. 200 karakter)"
                        minLength={APPEARANCE_MIN_LENGTH} maxLength={APPEARANCE_MAX_LENGTH}/>

                    {canViewPrivate &&
                        <EditableTextSection title="Háttértörténet" value={description.backstory} onSave={value => saveDescription("backstory", value)} canEdit={canEdit} maxLength={CHARACTER_DESCRIPTION_MAX_LENGTH}
                            emptyText="A karakternek még nincs háttér történet megadva."
                            info="Az előéletet csak a karakter játékosa és a mesélők ismerik."
                            editHint="Honnan indult a karaktered, és mi vezette el idáig? Írd le azokat az eseményeket, kapcsolatokat és döntéseket, amelyek mindeddig az útjait formálták. Fontos! Extrém előnyöket biztosító képességekre, tárgyakra nem tehet szert a karaktered a múltjából adódóan. Ezeket a játék során kell beszerezned. :)"/>
                    }
                </div>

                <ActiveGames games={toActiveGameSummaries(activity.activeGames)} className={styles.aside}/>
            </div>

            {(canViewPrivate || canEdit) &&
                <div className={styles.privateRow}>
                    {canViewPrivate &&
                        <EditableTextSection title="Titkok és célok" value={description.secrets} onSave={value => saveDescription("secrets", value)} canEdit={canEdit} maxLength={CHARACTER_DESCRIPTION_MAX_LENGTH}
                            emptyText="A karakternek még nincsenek titkai és céljai megadva."
                            info="A titkokat és célokat csak a karakter játékosa és a mesélők láthatják." className={styles.privateColumn}
                            editHint="Mit rejteget a karaktered a világ elől, és mire vágyik igazán? A mesélők ezekből szőhetnek számára személyes szálakat a történetbe."/>
                    }

                    {canViewNotes &&
                        <EditableTextSection title="Saját jegyzetek" value={description.notes} onSave={value => saveDescription("notes", value)} canEdit={canEdit} maxLength={CHARACTER_DESCRIPTION_MAX_LENGTH}
                            emptyText="Még nincsenek jegyzeteid ehhez a karakterhez."
                            info="A jegyzeteidet csak te látod." className={styles.privateColumn}/>
                    }
                </div>
            }

            <QuoteSection quote={quote} onSave={setQuote} canEdit={canEdit}/>
        </article>
    );
}
