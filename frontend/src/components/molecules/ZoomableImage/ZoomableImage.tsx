"use client"

import Image from "next/image";
import { ReactNode, useRef } from "react";

import IconButton from "@/components/atoms/IconButton/IconButton";
import { usePanZoom } from "@/hooks/usePanZoom";

import * as styles from "./ZoomableImage.css";

export interface ZoomableImageOverlay {
    id: string,
    x: number,
    y: number,
    content: ReactNode
}

type ZoomableImageProps = {
    image: { url: string, alt: string, width: number, height: number },
    overlays: ZoomableImageOverlay[],
    maxZoom?: number
}

export default function ZoomableImage({ image, overlays, maxZoom = 4 }: ZoomableImageProps) {
    const viewportRef = useRef<HTMLDivElement>(null);
    const { view, zoomIn, zoomOut, reset } = usePanZoom(viewportRef, image, maxZoom);

    return (
        <div className={styles.zoomable}>
            <div ref={viewportRef} className={styles.viewport}>
                {view && (
                    <div className={styles.stage} style={{
                        width: image.width,
                        height: image.height,
                        transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
                    }}>
                        <Image src={image.url} alt={image.alt} width={image.width} height={image.height}
                            unoptimized priority draggable={false} className={styles.image}/>
                        {overlays.map(overlay => (
                            <div key={overlay.id} className={styles.anchor} style={{
                                left: `${overlay.x * 100}%`,
                                top: `${overlay.y * 100}%`,
                                transform: `scale(${1 / view.scale})`,
                            }}>
                                {overlay.content}
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <div className={styles.controls}>
                <IconButton icon="add" label="Nagyítás" onClick={zoomIn} className={styles.control}/>
                <IconButton icon="remove" label="Kicsinyítés" onClick={zoomOut} className={styles.control}/>
                <IconButton icon="fit_screen" label="Teljes nézet" onClick={reset} className={styles.control}/>
            </div>
        </div>
    );
}
