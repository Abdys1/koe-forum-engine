import { RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { clampView, fitView, isFitted, panBy, PanZoom, PanZoomBounds, Point, Size, toBounds, zoomAt } from "@/utils/panZoom";

const WHEEL_ZOOM_SPEED = 0.0015;
const BUTTON_ZOOM_FACTOR = 1.5;
const DRAG_THRESHOLD = 4;

export interface PanZoomControls {
    view: PanZoom | null,
    zoomIn: () => void,
    zoomOut: () => void,
    reset: () => void
}

export function usePanZoom(viewportRef: RefObject<HTMLElement>, content: Size, maxZoom: number): PanZoomControls {
    const [viewport, setViewport] = useState<Size | null>(null);
    const [view, setView] = useState<PanZoom | null>(null);
    const { width: contentWidth, height: contentHeight } = content;
    const bounds = useMemo(
        () => viewport && toBounds(viewport, { width: contentWidth, height: contentHeight }, maxZoom),
        [viewport, contentWidth, contentHeight, maxZoom]
    );
    const boundsRef = useRef<PanZoomBounds | null>(null);

    useEffect(() => {
        const previousBounds = boundsRef.current;
        boundsRef.current = bounds;
        if (!bounds) {
            return;
        }
        setView(current => current && previousBounds && !isFitted(current, previousBounds)
            ? clampView(current, bounds)
            : fitView(bounds));
    }, [bounds]);

    useEffect(() => {
        const element = viewportRef.current;
        if (!element) {
            return;
        }
        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            setViewport(width > 0 && height > 0 ? { width, height } : null);
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [viewportRef]);

    useEffect(() => {
        const element = viewportRef.current;
        if (!element) {
            return;
        }
        const pointers = new Map<number, Point>();
        let dragStart: Point | null = null;
        let dragging = false;
        let suppressClick = false;

        const update = (change: (current: PanZoom, bounds: PanZoomBounds) => PanZoom) => {
            const currentBounds = boundsRef.current;
            if (currentBounds) {
                setView(current => current && change(current, currentBounds));
            }
        };
        const localPoint = (event: { clientX: number, clientY: number }): Point => {
            const rect = element.getBoundingClientRect();
            return { x: event.clientX - rect.left, y: event.clientY - rect.top };
        };

        const onWheel = (event: WheelEvent) => {
            event.preventDefault();
            const point = localPoint(event);
            update((current, currentBounds) => zoomAt(current, Math.exp(-event.deltaY * WHEEL_ZOOM_SPEED), point, currentBounds));
        };
        const onPointerDown = (event: PointerEvent) => {
            const point = localPoint(event);
            pointers.set(event.pointerId, point);
            if (pointers.size === 1) {
                dragStart = point;
                dragging = false;
                suppressClick = false;
            }
        };
        const onPointerMove = (event: PointerEvent) => {
            const previous = pointers.get(event.pointerId);
            if (!previous) {
                return;
            }
            const point = localPoint(event);
            if (!dragging && dragStart && Math.hypot(point.x - dragStart.x, point.y - dragStart.y) > DRAG_THRESHOLD) {
                dragging = true;
                element.setPointerCapture(event.pointerId);
            }
            if (!dragging) {
                return;
            }
            const others = Array.from(pointers).filter(([id]) => id !== event.pointerId).map(([, other]) => other);
            pointers.set(event.pointerId, point);
            if (others.length === 1) {
                const [other] = others;
                const factor = Math.hypot(point.x - other.x, point.y - other.y) / Math.hypot(previous.x - other.x, previous.y - other.y);
                const center = { x: (point.x + other.x) / 2, y: (point.y + other.y) / 2 };
                const delta = { x: (point.x - previous.x) / 2, y: (point.y - previous.y) / 2 };
                update((current, currentBounds) => panBy(zoomAt(current, factor || 1, center, currentBounds), delta, currentBounds));
            } else {
                update((current, currentBounds) => panBy(current, { x: point.x - previous.x, y: point.y - previous.y }, currentBounds));
            }
        };
        const onPointerUp = (event: PointerEvent) => {
            pointers.delete(event.pointerId);
            if (pointers.size === 0) {
                suppressClick = dragging;
                dragging = false;
                dragStart = null;
            }
        };
        const onClickCapture = (event: MouseEvent) => {
            if (suppressClick) {
                event.preventDefault();
                event.stopPropagation();
                suppressClick = false;
            }
        };

        element.addEventListener("wheel", onWheel, { passive: false });
        element.addEventListener("pointerdown", onPointerDown);
        element.addEventListener("pointermove", onPointerMove);
        element.addEventListener("pointerup", onPointerUp);
        element.addEventListener("pointercancel", onPointerUp);
        element.addEventListener("click", onClickCapture, true);
        return () => {
            element.removeEventListener("wheel", onWheel);
            element.removeEventListener("pointerdown", onPointerDown);
            element.removeEventListener("pointermove", onPointerMove);
            element.removeEventListener("pointerup", onPointerUp);
            element.removeEventListener("pointercancel", onPointerUp);
            element.removeEventListener("click", onClickCapture, true);
        };
    }, [viewportRef]);

    const zoomByButton = useCallback((factor: number) => {
        const currentBounds = boundsRef.current;
        if (currentBounds) {
            const center = { x: currentBounds.viewport.width / 2, y: currentBounds.viewport.height / 2 };
            setView(current => current && zoomAt(current, factor, center, currentBounds));
        }
    }, []);

    const reset = useCallback(() => {
        const currentBounds = boundsRef.current;
        if (currentBounds) {
            setView(fitView(currentBounds));
        }
    }, []);

    return {
        view,
        zoomIn: useCallback(() => zoomByButton(BUTTON_ZOOM_FACTOR), [zoomByButton]),
        zoomOut: useCallback(() => zoomByButton(1 / BUTTON_ZOOM_FACTOR), [zoomByButton]),
        reset,
    };
}
