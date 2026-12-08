"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
const foods = [
  {
    name: "Thakali Khana",
    image: "/dumpling.png",
  },
  {
    name: "Momo",
    image: "/crepe.png",
  },
  {
    name: "Omelet",
    image: "/salad.png",
  },
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % foods.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-[calc(100vh-80px)] w-full overflow-hidden bg-[#F7F7F2]">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[#F7F7F2]" />

        <div
          className="absolute inset-0 pointer-events-none bg-[#788653]"
          style={{
            clipPath: "polygon(100% 0, 100% 100%, 0 100%)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
          }}
        />
      </div>
      <div className="absolute left-5 top-[20%] z-20 max-w-[45%] -translate-y-1/2 md:left-[8%] md:top-1/4 md:max-w-[35%]">
        <h1 className="text-4xl font-bold leading-tight  font-[var(--font-syne)] text-[#292D23] md:text-4xl lg:text-6xl xl:text-8xl">
          Food at
          <span className="block">your pace.</span>
        </h1>
      </div>
      <div className="absolute right-5 top-[80%] z-20 max-w-[45%] -translate-y-1/2 text-right md:right-[8%] md:top-3/4 md:max-w-[35%]">
        <h2 className="text-4xl font-bold leading-tight text-white md:text-4xl lg:text-6xl xl:text-8xl">
          Dine In
          <span className="block text-[#E9EEDC]">or Out.</span>
        </h2>
      </div>
      <div className="absolute inset-0 z-30 flex flex-col items-center justify-center pointer-events-none">
        <div className="absolute h-[300px] w-[300px] rounded-full border border-white/50  md:h-[420px] md:w-[420px] lg:h-[520px] lg:w-[520px]" />
        <div className="absolute h-[270px] w-[270px] rounded-full border border-white/40 md:h-[380px] md:w-[380px] lg:h-[470px] lg:w-[470px]" />
        <div
          key={activeIndex}
          className="relative h-[230px] w-[230px] overflow-hidden rounded-full bg-white border-[8px] border-white shadow-[0_15px_30px_rgba(0,0,0,0.15),0_30px_70px_rgba(0,0,0,0.25),0_0_40px_rgba(255,255,255,0.35)] md:h-[320px] md:w-[320px] lg:h-[390px] lg:w-[390px]   transition-all duration-700"
        >
          <Image
            src={foods[activeIndex].image}
            alt={foods[activeIndex].name}
            fill
            priority
            sizes="(max-width: 768px) 230px, (max-width: 1024px) 320px, 390px"
            className="object-cover animate-food-rotate drop-shadow-[0_12px_15px_rgba(0,0,0,0.25)]"
          />
        </div>
      </div>
      <Link
        href="/allBusiness"
        className="absolute bottom-10 lg:bottom-25 md:bottom-25 left-1/2 -translate-x-1/2 z-40 bg-[#292D23] px-8 py-4 text-white whitespace-nowrap md:text-xl font-semibold shadow-lg hover:bg-[#788653] hover:border-[#292D23] hover:border-2 hover:shadow-2xl hover:text-[#292D23] transition-colors tracking-widest"
      >
        Explore the Restaurants
      </Link>
    </section>
  );
}
