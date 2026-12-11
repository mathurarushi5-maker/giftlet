"use client";

import { motion } from "framer-motion";
import { useRef } from "react";
import { flowerById, fontCss, wrapById } from "@/lib/design";
import type { BouquetData, Stem } from "@/lib/types";

const GATHER = { x: 200, y: 392 };

export function FlowerHead({ flower, color }: { flower: string; color?: string }) {
  const c = color ?? flowerById(flower).colors[0];
  switch (flower) {
    case "rose":
      return (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} rx={17} ry={23} cy={-13} transform={`rotate(${a})`} fill={c} stroke="#000" strokeOpacity={0.08} />
          ))}
          <circle r={19} fill={c} />
          <circle r={19} fill="#000" opacity={0.07} />
          <path d="M-9 1 a9 9 0 1 1 9 9 a6 6 0 1 1 -5 -9 a3 3 0 1 1 3 3" stroke="#000" strokeOpacity={0.28} fill="none" strokeWidth={2.4} strokeLinecap="round" />
        </g>
      );
    case "tulip":
      return (
        <g>
          <path d="M-21 -6 C-24 22 24 22 21 -6 L15 -28 L6 -10 L0 -32 L-6 -10 L-15 -28 Z" fill={c} />
          <path d="M-7 -8 C-8 14 8 14 7 -8 L0 -30 Z" fill="#fff" opacity={0.22} />
          <path d="M-21 -6 C-24 22 24 22 21 -6" fill="none" stroke="#000" strokeOpacity={0.1} strokeWidth={2} />
        </g>
      );
    case "peony":
      return (
        <g>
          {Array.from({ length: 9 }).map((_, i) => (
            <circle key={i} r={14} cx={Math.cos((i / 9) * Math.PI * 2) * 17} cy={Math.sin((i / 9) * Math.PI * 2) * 17} fill={c} stroke="#000" strokeOpacity={0.06} />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <circle key={i} r={10} cx={Math.cos((i / 6) * Math.PI * 2 + 0.4) * 8} cy={Math.sin((i / 6) * Math.PI * 2 + 0.4) * 8} fill={c} />
          ))}
          <circle r={10} fill="#fff" opacity={0.35} />
          <circle r={4} fill="#000" opacity={0.08} />
        </g>
      );
    case "daisy":
      return (
        <g>
          {Array.from({ length: 13 }).map((_, i) => (
            <ellipse key={i} rx={6} ry={19} cy={-17} transform={`rotate(${(i * 360) / 13})`} fill={c} stroke="#d9d2c5" strokeWidth={1} />
          ))}
          <circle r={9} fill="#f6c445" />
          <circle r={9} fill="url(#seedDots)" />
        </g>
      );
    case "sunflower":
      return (
        <g>
          {Array.from({ length: 18 }).map((_, i) => (
            <path key={i} d="M-6 -14 Q0 -40 6 -14 Z" transform={`rotate(${i * 20})`} fill={c} stroke="#e0a400" strokeWidth={1} />
          ))}
          <circle r={16} fill="#6b4226" />
          <circle r={16} fill="url(#seedDots)" />
        </g>
      );
    case "lavender":
      return (
        <g>
          <line x1={0} y1={30} x2={0} y2={-50} stroke="#6f8f5e" strokeWidth={2.5} />
          {Array.from({ length: 10 }).map((_, i) => (
            <g key={i}>
              <ellipse rx={4.5} ry={7} cx={-4} cy={18 - i * 7} transform={`rotate(-20 -4 ${18 - i * 7})`} fill={c} />
              <ellipse rx={4.5} ry={7} cx={4} cy={15 - i * 7} transform={`rotate(20 4 ${15 - i * 7})`} fill={c} opacity={0.85} />
            </g>
          ))}
        </g>
      );
    case "hydrangea":
      return (
        <g>
          {Array.from({ length: 16 }).map((_, i) => {
            const a = i * 2.4;
            const rr = 5 + Math.sqrt(i) * 7;
            return (
              <g key={i} transform={`translate(${Math.cos(a) * rr} ${Math.sin(a) * rr}) rotate(${i * 23})`}>
                {[0, 90, 180, 270].map((r) => (
                  <ellipse key={r} rx={4} ry={6} cy={-5} transform={`rotate(${r})`} fill={c} stroke="#fff" strokeOpacity={0.5} />
                ))}
                <circle r={1.6} fill="#fff" />
              </g>
            );
          })}
        </g>
      );
    case "babysbreath":
      return (
        <g>
          {[[-22, -30], [-8, -42], [10, -36], [24, -22], [-28, -10], [4, -18], [18, -6]].map(([x, y], i) => (
            <g key={i}>
              <line x1={0} y1={26} x2={x} y2={y} stroke="#8aa77a" strokeWidth={1.4} />
              {[0, 1, 2, 3, 4].map((k) => (
                <circle key={k} cx={x + Math.cos(k * 1.3) * 5} cy={y + Math.sin(k * 1.3) * 5} r={3} fill={c} stroke="#e6e0d6" strokeWidth={0.6} />
              ))}
            </g>
          ))}
        </g>
      );
    case "eucalyptus":
      return (
        <g>
          <path d="M0 34 Q4 0 -2 -52" stroke="#6f8f7e" strokeWidth={2.5} fill="none" />
          {Array.from({ length: 6 }).map((_, i) => (
            <g key={i}>
              <circle cx={-9} cy={22 - i * 13} r={8 - i * 0.6} fill={c} stroke="#6f8f7e" strokeOpacity={0.4} />
              <circle cx={9} cy={16 - i * 13} r={8 - i * 0.6} fill={c} opacity={0.9} stroke="#6f8f7e" strokeOpacity={0.4} />
            </g>
          ))}
        </g>
      );
    default:
      return <circle r={20} fill={c} />;
  }
}

const stemPath = (s: Stem) => {
  const mx = (s.x + GATHER.x) / 2 + (s.x - GATHER.x) * 0.15;
  const my = (s.y + GATHER.y) / 2;
  return `M${s.x} ${s.y + 10} Q${mx} ${my} ${GATHER.x + (s.x - GATHER.x) * 0.05} ${GATHER.y + 40}`;
};

export function Bouquet({
  data,
  bloom = false,
  editable = false,
  selectedId,
  onSelect,
  onMove,
  className = "",
}: {
  data: BouquetData;
  bloom?: boolean;
  editable?: boolean;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onMove?: (id: string, x: number, y: number) => void;
  className?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrap = wrapById(data.wrap);
  const order = [...data.stems].sort((a, b) => a.y - b.y);

  const startDrag = (e: React.PointerEvent, s: Stem) => {
    if (!editable) return;
    e.stopPropagation();
    onSelect?.(s.id);
    const svg = svgRef.current!;
    const rect = svg.getBoundingClientRect();
    const k = 400 / rect.width;
    const sx = e.clientX, sy = e.clientY, ox = s.x, oy = s.y;
    const move = (ev: PointerEvent) => {
      const nx = Math.max(40, Math.min(360, ox + (ev.clientX - sx) * k));
      const ny = Math.max(50, Math.min(300, oy + (ev.clientY - sy) * k));
      onMove?.(s.id, nx, ny);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 500"
      className={`w-full select-none touch-none ${className}`}
      style={{ aspectRatio: "4 / 5" }}
      onPointerDown={() => editable && onSelect?.(null)}
    >
      <defs>
        <pattern id="seedDots" width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.9" fill="#000" opacity="0.25" />
        </pattern>
        <linearGradient id="wrapShade" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.12" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.14" />
        </linearGradient>
      </defs>

      {/* back wrap */}
      <motion.g initial={bloom ? { opacity: 0, y: 40 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <path d="M44 170 L120 112 L200 146 L282 108 L356 170 L224 452 L176 452 Z" fill={wrap.back} stroke={wrap.line} strokeWidth={2} strokeLinejoin="round" />
        <path d="M44 170 L120 112 L200 146 L282 108 L356 170 L224 452 L176 452 Z" fill="url(#wrapShade)" />
      </motion.g>

      {/* stems */}
      {data.stems.map((s, i) => (
        <motion.path
          key={`stem-${s.id}`}
          d={stemPath(s)}
          stroke="#6b8f5e"
          strokeWidth={3.5}
          fill="none"
          strokeLinecap="round"
          initial={bloom ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.3 + i * 0.05, duration: 0.6 }}
        />
      ))}

      {/* flower heads */}
      {order.map((s, i) => (
        <g
          key={s.id}
          transform={`translate(${s.x} ${s.y}) rotate(${s.rot}) scale(${s.scale})`}
          onPointerDown={(e) => startDrag(e, s)}
          style={{ cursor: editable ? "grab" : "default" }}
        >
          <motion.g
            initial={bloom ? { scale: 0, rotate: -40 } : false}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.8 + i * 0.12, type: "spring", stiffness: 180, damping: 12 }}
          >
            <FlowerHead flower={s.flower} color={s.color} />
          </motion.g>
        </g>
      ))}

      {editable &&
        data.stems
          .filter((s) => s.id === selectedId)
          .map((s) => (
            <circle key="sel" cx={s.x} cy={s.y} r={44 * s.scale} fill="none" stroke="#e8849e" strokeWidth={2.5} strokeDasharray="6 5" style={{ pointerEvents: "none" }} />
          ))}

      {/* front wrap */}
      <motion.g initial={bloom ? { opacity: 0, y: 60 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }} style={{ pointerEvents: "none" }}>
        <path d="M92 262 Q150 292 200 280 Q250 292 308 262 L226 456 L174 456 Z" fill={wrap.front} stroke={wrap.line} strokeWidth={2} strokeLinejoin="round" />
        <path d="M150 285 L190 452 M252 284 L212 452" stroke={wrap.line} strokeOpacity={0.6} strokeWidth={1.5} fill="none" />
        <path d="M92 262 Q150 292 200 280 Q250 292 308 262 L226 456 L174 456 Z" fill="url(#wrapShade)" />
        {data.wrap === "news" &&
          [300, 320, 340, 360, 380].map((y) => (
            <line key={y} x1={140 + (y - 300) * 0.35} x2={260 - (y - 300) * 0.35} y1={y} y2={y} stroke="#8d8676" strokeOpacity={0.35} strokeDasharray="10 3 18 3" />
          ))}
      </motion.g>

      {/* ribbon */}
      <motion.g
        initial={bloom ? { scale: 0 } : false}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5, type: "spring" }}
        style={{ pointerEvents: "none", transformOrigin: "200px 390px" }}
      >
        <path d="M200 392 L172 448 L182 446 L186 456 Z" fill={data.ribbon} stroke="#000" strokeOpacity={0.12} />
        <path d="M200 392 L226 450 L216 447 L213 458 Z" fill={data.ribbon} stroke="#000" strokeOpacity={0.12} />
        <ellipse cx={180} cy={384} rx={22} ry={12} transform="rotate(-18 180 384)" fill="none" stroke={data.ribbon} strokeWidth={8} />
        <ellipse cx={220} cy={384} rx={22} ry={12} transform="rotate(18 220 384)" fill="none" stroke={data.ribbon} strokeWidth={8} />
        <circle cx={200} cy={390} r={8} fill={data.ribbon} stroke="#000" strokeOpacity={0.15} />
      </motion.g>

      {/* tag */}
      {data.tag && (
        <motion.g
          initial={bloom ? { opacity: 0, rotate: -30 } : false}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ delay: 1.6, type: "spring", stiffness: 120 }}
          style={{ pointerEvents: "none", transformOrigin: "205px 394px" }}
        >
          <path d="M205 394 Q240 410 262 420" stroke="#8b6f5a" strokeWidth={1.4} fill="none" />
          <g transform="translate(250 410) rotate(-8)">
            <path d="M0 10 L14 0 L118 0 L118 62 L14 62 L0 52 Z" fill="#fffaf0" stroke="#d8c7b1" strokeWidth={1.5} />
            <circle cx={12} cy={31} r={3.5} fill="none" stroke="#b9a58e" strokeWidth={1.5} />
            <foreignObject x={20} y={4} width={94} height={54}>
              <div
                style={{
                  fontFamily: fontCss("caveat"),
                  fontSize: data.tag.length > 26 ? 13 : 17,
                  lineHeight: 1.05,
                  color: "#5b3a45",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  overflow: "hidden",
                  wordBreak: "break-word",
                }}
              >
                {data.tag}
              </div>
            </foreignObject>
          </g>
        </motion.g>
      )}
    </svg>
  );
}
