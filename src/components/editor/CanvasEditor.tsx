"use client";

import { useRef, type ReactNode } from "react";
import { ElementContent, elementBoxStyle } from "@/components/PageView";
import type { GiftElement, Page } from "@/lib/types";

type Mode = "move" | "scale" | "rotate";

export function CanvasEditor({
  page,
  texture,
  aspect,
  selectedId,
  onSelect,
  onUpdate,
  onPhotoRequest,
  onEditText,
  underlay,
}: {
  page: Page;
  texture: string;
  aspect: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, patch: Partial<GiftElement>) => void;
  onPhotoRequest: (id: string) => void;
  onEditText: () => void;
  /** Decorations drawn beneath the elements (postcard lines, puzzle cuts…). */
  underlay?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const begin = (e: React.PointerEvent, el: GiftElement, mode: Mode) => {
    e.stopPropagation();
    e.preventDefault();
    onSelect(el.id);
    const rect = ref.current!.getBoundingClientRect();
    const cx = rect.left + (el.x / 100) * rect.width;
    const cy = rect.top + (el.y / 100) * rect.height;
    const sx = e.clientX;
    const sy = e.clientY;
    const d0 = Math.hypot(sx - cx, sy - cy) || 1;

    const move = (ev: PointerEvent) => {
      if (mode === "move") {
        onUpdate(el.id, {
          x: Math.max(-5, Math.min(105, el.x + ((ev.clientX - sx) / rect.width) * 100)),
          y: Math.max(-5, Math.min(105, el.y + ((ev.clientY - sy) / rect.height) * 100)),
        });
      } else if (mode === "scale") {
        const k = Math.hypot(ev.clientX - cx, ev.clientY - cy) / d0;
        const w = Math.max(4, Math.min(140, el.w * k));
        const ratio = w / el.w;
        onUpdate(el.id, el.kind === "text" ? { w, size: Math.max(1.5, (el.size ?? 6) * ratio) } : { w });
      } else {
        let a = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90;
        if (a > 180) a -= 360;
        if (ev.shiftKey) a = Math.round(a / 15) * 15;
        else if (Math.abs(a) < 4) a = 0;
        onUpdate(el.id, { rot: Math.round(a) });
      }
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <div
      ref={ref}
      className={`paper tex-${texture} deckle w-full touch-none select-none rounded-md`}
      style={{ aspectRatio: aspect, overflow: "visible" }}
      onPointerDown={() => onSelect(null)}
    >
      {underlay}
      {page.elements.map((el) => {
        const selected = el.id === selectedId;
        return (
          <div
            key={el.id}
            style={{ ...elementBoxStyle(el), cursor: "move" }}
            onPointerDown={(e) => begin(e, el, "move")}
            onDoubleClick={() => (el.kind === "photo" ? onPhotoRequest(el.id) : el.kind === "text" ? onEditText() : null)}
            className={`group ${selected ? "z-[5]" : ""}`}
          >
            <ElementContent el={el} emptyPhotoHint />
            <div
              className={`pointer-events-none absolute -inset-1.5 rounded-md border-2 transition ${
                selected ? "border-dashed border-blush-deep" : "border-transparent group-hover:border-blush-deep/40"
              }`}
            />
            {selected && (
              <>
                <div className="pointer-events-none absolute left-1/2 -top-7 h-5 w-0.5 -translate-x-1/2 bg-blush-deep" />
                <button
                  aria-label="Rotate"
                  title="Drag to rotate (hold Shift to snap)"
                  className="absolute left-1/2 -top-10 h-5 w-5 -translate-x-1/2 cursor-grab rounded-full border-2 border-blush-deep bg-white shadow"
                  onPointerDown={(e) => begin(e, el, "rotate")}
                />
                <button
                  aria-label="Resize"
                  title="Drag to resize"
                  className="absolute -bottom-3.5 -right-3.5 h-5 w-5 cursor-nwse-resize rounded-md border-2 border-blush-deep bg-white shadow"
                  onPointerDown={(e) => begin(e, el, "scale")}
                />
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
