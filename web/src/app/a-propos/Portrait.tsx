// web/src/app/a-propos/Portrait.tsx : photo du développeur, ou initiales de son nom si la photo manque
"use client";

import { useState } from "react";
import Image from "next/image";

export default function Portrait({ src, nom }: { src: string; nom: string }) {
  const [erreur, setErreur] = useState(false);
  const initiales = nom
    .split(" ")
    .slice(0, 2)
    .map((mot) => mot[0])
    .join("");

  if (erreur) {
    return (
      <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-[#F4C01F] bg-[#F4C01F] text-base font-extrabold text-[#172A40]">
        {initiales}
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={`Photo de ${nom}`}
      width={64}
      height={64}
      loading="eager"
      onError={() => setErreur(true)}
      className="h-16 w-16 shrink-0 rounded-full border-2 border-[#F4C01F] object-cover object-[50%_20%]"
    />
  );
}