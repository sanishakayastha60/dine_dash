"use client";

import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { MapPin, ArrowRight } from "lucide-react";

type Props = {
  id: string;
  name: string;
  description: string | null;
  address: string;
  businessType: string;
  coverUrl: string | null;
  logoUrl: string | null;
  allowDineIn: boolean;
  allowPickup: boolean;
};

export default function BusinessCard({
  id,
  name,
  description,
  address,
  businessType,
  coverUrl,
  logoUrl,
  allowDineIn,
  allowPickup,
}: Props) {
  const router = useRouter();

  const cardStyle = {
    "--cover-image": `url("${coverUrl || "/bg.jfif"}")`,
  } as CSSProperties;

  return (
    <div
      onClick={() => router.push(`/info/${id}`)}
      className="group relative flex w-full min-w-0 h-[230px]
      overflow-hidden bg-[#F7F7F2] shadow-md
      hover:shadow-xl 
      duration-300 cursor-pointer"
    >
      <div
        className="absolute inset-0 z-50 flex items-center justify-center
    bg-black/40 opacity-0 group-hover:opacity-100
    transition-opacity duration-300"
      >
        <button
          className="px-6 py-2.5 bg-white text-gray-900
      text-sm font-semibold tracking-wide
      hover:bg-[#292D23] hover:text-white
      transition-all duration-300 flex items-center justify-center gap-2"
        >
          <span className="text-center">View More</span>
          <ArrowRight size={18} />
        </button>
      </div>
      <div
        className="relative z-10 flex flex-col justify-between
        w-[58%] p-5 pr-8"
      >
        <div>
          <span
            className="text-xs font-bold uppercase tracking-tight
            text-[#788653]"
          >
            {businessType}
          </span>

          <h2
            className="mt-2 text-xl font-bold text-gray-900
            break-words leading-tight"
          >
            {name}
          </h2>

          <p className="mt-2 text-sm text-gray-500 line-clamp-2">
            {description || "Discover this business."}
          </p>
        </div>

        <div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <MapPin size={18} />
            <span className="text-sm line-clamp-1">{address}</span>
          </div>

          {allowDineIn && allowPickup ? (
            <span
              className="inline-block mt-3 text-xs font-semibold
              text-red-500"
            >
              Pickup & Dine In Here
            </span>
          ) : allowDineIn ? (
            <span
              className="inline-block mt-3 text-xs font-semibold
              text-red-500"
            >
              Table Reservations Available
            </span>
          ) : allowPickup ? (
            <span
              className="inline-block mt-3 text-xs font-semibold
              text-red-500"
            >
              Pickup Available
            </span>
          ) : null}
        </div>
      </div>
      <div
        className="absolute z-20 top-[-15%] left-[54%]
        h-[130%] w-[55px] bg-[#F7F7F2]"
        style={{
          clipPath: "ellipse(48% 50% at 0% 50%)",
        }}
      />
      <div className="relative w-[42%] bg-cover bg-center" style={cardStyle}>
        <div className="absolute inset-0 bg-[#788653]" />

        <div
          className="absolute inset-0 flex flex-col
          items-center justify-center p-4 text-center"
        >
          <img
            src={coverUrl || "/backgroundTable.png"}
            alt={`${name} logo`}
            className="w-30 h-30 rounded-full object-cover
                border-4 border-white text-sm text-center shadow-lg mb-3 bg-white"
          />

          <h3
            className="text-white font-bold text-lg
            drop-shadow-lg line-clamp-2"
          >
            {name}
          </h3>
        </div>
      </div>
    </div>
  );
}
