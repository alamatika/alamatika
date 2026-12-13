
"use client";

import Image from "next/image";
import Navbar from "../components/navbar";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function Home() {
  const [appearance, setAppearance] = useState<Record<string, string>>({});

  const characterX = Number(appearance.homepage_character_video_x ?? 50);
  const characterY = Number(appearance.homepage_character_video_y ?? 70);
  const characterWidth = Number(appearance.homepage_character_video_width ?? 35);

  useEffect(() => {
    async function loadAppearance() {
      const { data } = await supabase
        .from("appearance")
        .select("*");

      if (!data) return;

      const map: Record<string, string> = {};

      data.forEach((item) => {
        map[item.key] = item.value;
      });

      setAppearance(map);
    }

    loadAppearance();
  }, []);

  const sections = [
    {
      title: "Manga",
      description: "Explore stories through reading and animation.",
      category: "STORIES",
      href: "/read",
    },
    {
      title: "AI",
      description: "Discover artificial intelligence tools and assistance.",
      category: "TECHNOLOGY",
      href: "/ai",
    },
    {
      title: "Community",
      description: "Ask questions, exchange ideas and share knowledge.",
      category: "DISCUSSIONS",
      href: "/community",
    },
    {
      title: "Promotions",
      description: "Discover useful websites, services and offers.",
      category: "DISCOVER",
      href: "/promotions",
    },
    {
      title: "Updates",
      description: "Read announcements and the latest from Alamatika.",
      category: "NEWS",
      href: "/news",
    },
  ];

  return (
    <main className="relative min-h-screen text-white flex flex-col items-center overflow-hidden">

      {/* BACKGROUND VIDEO */}
      {appearance.homepage_background_video ? (
        <video
          src={appearance.homepage_background_video}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover -z-10"
        />
      ) : (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat -z-10"
          style={{
            backgroundImage: `url(${
              appearance.homepage_background ??
              "/backgrounds/home-v3.jpg"
            })`,
          }}
        />
      )}

      <Navbar />

      {/* CHARACTER VIDEO */}
      {appearance.homepage_character_video && (
        <video
          src={appearance.homepage_character_video}
          autoPlay
          muted
          loop
          playsInline
          className="absolute z-0 pointer-events-none object-contain"
          style={{
            left: `${characterX}%`,
            top: `${characterY}%`,
            width: `${characterWidth}%`,
            transform: "translate(-50%, -50%)",
          }}
        />
      )}

      {/* HERO */}
      <section className="relative z-10 w-full flex flex-col items-center pt-28 sm:pt-32">
        <Image
          src={
            appearance.homepage_logo ??
            "/logos/alamatika-logo-gold1.png"
          }
          alt="Alamatika Logo"
          width={900}
          height={320}
          priority
          className="w-[90%] max-w-[800px] h-auto"
        />
      </section>

      {/* EXPLORE SECTIONS */}
      <section className="relative z-10 w-full max-w-7xl px-5 sm:px-8 mt-20 mb-16">

        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-semibold text-yellow-400">
            Explore Alamatika
          </h2>

          <p className="mt-3 text-sm sm:text-base text-gray-300">
            Discover stories, technology, ideas and more.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

          {sections.map((section) => (
            <Link
              key={section.title}
              href={section.href}
              className="group rounded-2xl border border-white/15 bg-black/50 backdrop-blur-md p-6 sm:p-7 transition duration-300 hover:border-yellow-500/70 hover:bg-black/70 hover:-translate-y-1"
            >
              <p className="text-xs tracking-[0.2em] text-yellow-500 mb-4">
                {section.category}
              </p>

              <h3 className="text-xl sm:text-2xl font-semibold text-white group-hover:text-yellow-400 transition">
                {section.title}
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-300">
                {section.description}
              </p>

              <div className="mt-6 text-sm text-yellow-400">
                Explore <span className="inline-block transition group-hover:translate-x-2">→</span>
              </div>
            </Link>
          ))}

        </div>
      </section>

      {/* OFFICIAL NOTICE */}
      <section className="relative z-10 w-full max-w-3xl px-5 mb-16 text-center">
        <div className="rounded-2xl border border-yellow-500/20 bg-black/50 backdrop-blur-md p-7 sm:p-9">

          <h2 className="text-2xl text-yellow-400 font-bold">
            Official Notice
          </h2>

          <p className="mt-4 text-sm sm:text-base text-gray-300 leading-8">
            This is the official Alamatika website.
            <br />
            We will never ask for payments through private messages outside this website,
            unofficial accounts, or unofficial websites.
            <br /><br />
            Please refer only to the official links published here.
          </p>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 mt-auto pb-8 text-gray-400 text-xs sm:text-sm text-center px-4">
        © Alamatika. All Rights Reserved.
        <br />
        Version 1.0.0
      </footer>

    </main>
  );<main className="relative min-h-screen bg-black text-white flex flex-col items-center overflow-hidden"></main>
}
