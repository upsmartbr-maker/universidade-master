"use client";

import { useState } from "react";
import Image from "next/image";
import { GraduationCap } from "lucide-react";
import type { CourseImageItem } from "@/lib/courses-repo";

export default function ProductGallery({
  images,
  courseName,
}: {
  images: CourseImageItem[];
  courseName: string;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (images.length === 0) {
    return (
      <div className="aspect-[16/10] w-full rounded-2xl bg-gradient-to-br from-[#0B1437] to-[#132559] border border-slate-200 flex flex-col items-center justify-center text-white p-6">
        <GraduationCap
          className="w-14 h-14 text-[var(--gold)] mb-3"
          aria-hidden="true"
        />
        <p className="font-serif-display text-lg font-bold text-center">
          {courseName}
        </p>
        <p className="text-xs text-slate-300 mt-1">
          Material digital organizado para estudo imediato
        </p>
      </div>
    );
  }

  const active = images[selectedIdx] ?? images[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-sm">
        <Image
          src={active.imageUrl}
          alt={active.altText || courseName}
          fill
          sizes="(min-width: 1024px) 680px, 100vw"
          priority
          className="object-cover object-center"
        />
      </div>

      {images.length > 1 && (
        <div
          className="grid grid-cols-5 gap-2.5"
          role="group"
          aria-label="Galeria de imagens do curso"
        >
          {images.map((img, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={img.id || `${img.imageUrl}-${idx}`}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                aria-label={`Ver imagem ${idx + 1} de ${images.length}`}
                aria-current={isSelected ? "true" : undefined}
                className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all ${
                  isSelected
                    ? "border-[var(--gold)] ring-2 ring-[var(--gold)]/30"
                    : "border-slate-200 hover:border-[#0B1437]/40 opacity-80 hover:opacity-100"
                }`}
              >
                <Image
                  src={img.imageUrl}
                  alt={img.altText || `${courseName} — miniatura ${idx + 1}`}
                  fill
                  sizes="140px"
                  className="object-cover object-center"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
