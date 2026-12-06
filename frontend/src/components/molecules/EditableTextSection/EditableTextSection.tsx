'use client'

import clsx from "clsx";
import { useId, useState } from "react";

import AlertMessage from "@/components/atoms/AlertMessage/AlertMessage";
import Button from "@/components/atoms/Button/Button";
import Icon from "@/components/atoms/Icon/Icon";
import IconButton from "@/components/atoms/IconButton/IconButton";
import PanelHeading from "@/components/molecules/PanelHeading/PanelHeading";
import { splitParagraphs } from "@/utils/text";

import * as styles from "./EditableTextSection.css";

const numberFormatter = new Intl.NumberFormat("hu-HU");

type EditableTextSectionProps = {
    title: string,
    value?: string,
    emptyText: string,
    info?: string,
    editHint?: string,
    minLength?: number,
    maxLength?: number,
    canEdit: boolean,
    onSave: (value: string) => Promise<string | null>,
    className?: string
}

export default function EditableTextSection({ title, value, emptyText, info, editHint, minLength = 0, maxLength, canEdit, onSave, className }: EditableTextSectionProps) {
    const titleId = useId();
    const hintId = useId();
    const [isEditing, setIsEditing] = useState(false);
    const [draft, setDraft] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const draftLength = draft.trim().length;
    const isTooShort = draftLength < minLength;
    const paragraphs = splitParagraphs(value);

    function startEditing(): void {
        setDraft(value ?? "");
        setError(null);
        setIsEditing(true);
    }

    function cancelEditing(): void {
        if (isSaving) return;
        setIsEditing(false);
    }

    async function save(): Promise<void> {
        if (isTooShort || isSaving) return;
        setIsSaving(true);
        const saveError = await onSave(draft.trim());
        setIsSaving(false);
        setError(saveError);
        if (!saveError) {
            setIsEditing(false);
        }
    }

    return (
        <section className={className} aria-labelledby={titleId}>
            <PanelHeading id={titleId} title={title} action={canEdit && !isEditing &&
                <IconButton icon="edit" label={`${title} szerkesztése`} onClick={startEditing}/>
            }/>
            {info &&
                <p className={styles.info}>
                    <Icon name="lock" className={styles.infoIcon}/>
                    {info}
                </p>
            }
            {isEditing
                ? <form className={styles.form} onSubmit={event => { event.preventDefault(); void save(); }}>
                    {editHint && <p id={hintId} className={styles.editHint}>{editHint}</p>}
                    <textarea className={styles.textarea} value={draft} aria-labelledby={titleId} autoFocus maxLength={maxLength}
                        aria-describedby={editHint ? hintId : undefined}
                        onChange={event => setDraft(event.target.value)}
                        onKeyDown={event => event.key === "Escape" && cancelEditing()}/>
                    {error && <AlertMessage>{error}</AlertMessage>}
                    <div className={styles.actions}>
                        {minLength > 0 &&
                            <span className={clsx(styles.counter, !isTooShort && styles.counterValid)}>
                                {numberFormatter.format(draftLength)} / min. {numberFormatter.format(minLength)} karakter
                            </span>
                        }
                        <Button title="Mégse" variant="ghost" size="small" onClick={cancelEditing} disabled={isSaving}/>
                        <Button title={isSaving ? "Mentés…" : "Mentés"} variant="gold" size="small" type="submit" disabled={isTooShort || isSaving}/>
                    </div>
                  </form>
                : paragraphs.length > 0
                    ? <div className={styles.body}>
                        {paragraphs.map((paragraph, index) => <p key={index} className={styles.paragraph}>{paragraph}</p>)}
                      </div>
                    : <p className={styles.empty}>{emptyText}</p>
            }
        </section>
    );
}
