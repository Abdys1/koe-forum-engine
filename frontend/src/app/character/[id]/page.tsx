import CharacterTemplate from "@/components/templates/CharacterTemplate/CharacterTemplate";
import { canEditCharacterSheet } from "@/features/character/model/character";
import { getCharacterSheet } from "@/features/character/queries/getCharacterSheet";
import { auth } from "@/lib/auth/auth";

export default async function CharacterPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [characterSheet, session] = await Promise.all([getCharacterSheet(id), auth()]);
    const canViewPrivate = characterSheet?.character.includesPrivateDescription ?? false;
    const canViewNotes = characterSheet?.character.includesNotes ?? false;
    const canEdit = characterSheet ? canEditCharacterSheet(characterSheet.character, session?.user.activeCharacterId ?? null, session?.user.permissions ?? []) : false;

    return <CharacterTemplate characterSheet={characterSheet} canEdit={canEdit} canViewPrivate={canViewPrivate} canViewNotes={canViewNotes}/>;
}
