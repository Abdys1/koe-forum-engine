export interface Size {
    width: number,
    height: number
}

export interface Point {
    x: number,
    y: number
}

export interface PanZoom {
    scale: number,
    x: number,
    y: number
}

export interface PanZoomBounds {
    viewport: Size,
    content: Size,
    minScale: number,
    maxScale: number
}

export function toBounds(viewport: Size, content: Size, maxZoom: number): PanZoomBounds {
    const minScale = Math.min(viewport.width / content.width, viewport.height / content.height);
    return { viewport, content, minScale, maxScale: minScale * maxZoom };
}

export function fitView(bounds: PanZoomBounds): PanZoom {
    return clampView({ scale: bounds.minScale, x: 0, y: 0 }, bounds);
}

export function clampView(view: PanZoom, { viewport, content, minScale, maxScale }: PanZoomBounds): PanZoom {
    const scale = Math.min(Math.max(view.scale, minScale), maxScale);
    return {
        scale,
        x: clampOffset(view.x, viewport.width, content.width * scale),
        y: clampOffset(view.y, viewport.height, content.height * scale),
    };
}

export function zoomAt(view: PanZoom, factor: number, point: Point, bounds: PanZoomBounds): PanZoom {
    const scale = Math.min(Math.max(view.scale * factor, bounds.minScale), bounds.maxScale);
    const ratio = scale / view.scale;
    return clampView({
        scale,
        x: point.x - (point.x - view.x) * ratio,
        y: point.y - (point.y - view.y) * ratio,
    }, bounds);
}

export function panBy(view: PanZoom, delta: Point, bounds: PanZoomBounds): PanZoom {
    return clampView({ ...view, x: view.x + delta.x, y: view.y + delta.y }, bounds);
}

export function isFitted(view: PanZoom, bounds: PanZoomBounds): boolean {
    return view.scale <= bounds.minScale;
}

function clampOffset(offset: number, viewportLength: number, contentLength: number): number {
    if (contentLength <= viewportLength) {
        return (viewportLength - contentLength) / 2;
    }
    return Math.min(Math.max(offset, viewportLength - contentLength), 0);
}
