"use client";

import { motion } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";
import { fontCss } from "@/lib/design";
import type { GiftElement, Page } from "@/lib/types";

export function elementBoxStyle(el: GiftElement): CSSProperties {
  return {
    position: "absolute",
    left: `${el.x}%`,
    top: `${el.y}%`,
    width: `${el.w}%`,
    transform: `translate(-50%, -50%) rotate(${el.rot}deg)`,
  };
}

export function ElementContent({ el, emptyPhotoHint = false }: { el: GiftElement; emptyPhotoHint?: boolean }) {
  switch (el.kind) {
    case "text":
      return (
        <div
          style={{
            fontFamily: fontCss(el.font),
            fontSize: `${el.size ?? 6}cqw`,
            color: el.color || "var(--ink)",
            textAlign: el.align ?? "center",
            lineHeight: 1.2,
            whiteSpace: "pre-wrap",
            overflowWrap: "break-word",
          }}
        >
          {el.text}
        </div>
      );
    case "sticker":
      return (
        <div
          style={{ fontSize: `${el.w * 0.8}cqw`, lineHeight: 1.1, textAlign: "center", filter: "drop-shadow(0 2px 2px rgb(0 0 0 / .15))" }}
        >
          {el.sticker}
        </div>
      );
    case "tape":
      return <div className="washi" style={{ ["--tint" as string]: el.tint, aspectRatio: "4 / 1" }} />;
    case "photo": {
      const inner = el.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={el.src} alt="" className="h-full w-full object-cover" draggable={false} />
      ) : el.scene ? (
        <div className="grid h-full w-full place-items-center" style={{ background: el.scene.gradient }}>
          <span style={{ fontSize: `${el.w * 0.4}cqw` }}>{el.scene.emoji}</span>
        </div>
      ) : (
        <div className="grid h-full w-full place-items-center bg-black/5 text-center" style={{ color: "var(--ink)" }}>
          <span style={{ fontSize: `${Math.max(2.2, el.w * 0.07)}cqw`, opacity: 0.6, fontWeight: 700 }}>
            {emptyPhotoHint ? "📷\nDouble-click\nto add photo" : "📷"}
          </span>
        </div>
      );
      if (el.frame === "round")
        return <div className="aspect-square overflow-hidden rounded-full shadow-md ring-4 ring-white">{inner}</div>;
      if (el.frame === "wide") return <div className="aspect-[3/2] overflow-hidden rounded-sm shadow-md">{inner}</div>;
      if (el.frame === "plain") return <div className="aspect-[4/5] overflow-hidden rounded-sm shadow-md">{inner}</div>;
      return (
        <div className="polaroid">
          <div className="aspect-square overflow-hidden whitespace-pre-line">{inner}</div>
        </div>
      );
    }
  }
}

export function PageView({
  page,
  texture,
  aspect,
  className = "",
  animate = false,
  delay = 0,
  children,
  underlay,
  style,
}: {
  page: Page;
  texture: string;
  aspect: number;
  className?: string;
  animate?: boolean;
  delay?: number;
  children?: ReactNode;
  underlay?: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div className={`paper tex-${texture} ${className}`} style={{ aspectRatio: aspect, ...style }}>
      {underlay}
      {page.elements.map((el, i) => (
        <div key={el.id} style={elementBoxStyle(el)}>
          {animate ? (
            <motion.div
              initial={{ opacity: 0, scale: 1.35, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: delay + i * 0.12, type: "spring", stiffness: 260, damping: 18 }}
            >
              <ElementContent el={el} />
            </motion.div>
          ) : (
            <ElementContent el={el} />
          )}
        </div>
      ))}
      {children}
    </div>
  );
}
