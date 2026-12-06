import { useState } from "react";

import { Character, CharacterQuote } from "@/features/character/model/character";
import { useObjectUrl } from "@/hooks/useObjectUrl";

export interface CharacterSheetDraft {
    imageUrl: string,
    changeImage: (file: File) => void,
    quote: CharacterQuote | undefined,
    setQuote: (quote: CharacterQuote) => void
}

export function useCharacterSheetDraft(character: Character): CharacterSheetDraft {
    const [imageFile, setImageFile] = useState<File>();
    const [quote, setQuote] = useState(character.quote);
    const imageUrl = useObjectUrl(imageFile) ?? character.imageUrl;

    return {
        imageUrl,
        changeImage: setImageFile,
        quote, setQuote
    };
}
