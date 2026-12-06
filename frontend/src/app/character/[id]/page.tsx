import CharacterTemplate from "@/components/templates/CharacterTemplate/CharacterTemplate";
import { getCharacterSheet } from "@/features/character/queries/getCharacterSheet";

export default async function CharacterPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const characterSheet = await getCharacterSheet(id);
    const isOwn = characterSheet?.character.isOwn ?? false;

    return <CharacterTemplate characterSheet={characterSheet} canEdit={isOwn} canViewPrivate={isOwn}/>;
}
