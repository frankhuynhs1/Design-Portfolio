"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Navbar from "../../components/Navbar";
import CustomCursor from "../../components/CustomCursor";
import Starfield from "../../components/Starfield";
import GridSpotlight from "../../components/GridSpotlight";
import ProjectCard from "../../components/ProjectCard";
import { NordstromHero } from "../../components/ProjectHero";
import ReachMap from "../../components/ReachMap";
import ScrollReveal from "../../components/ScrollReveal";
import ServiceAwareness from "../../components/ServiceAwareness";
import TabWireframe from "../../components/TabWireframe";

const metrics = [
  { prefix: "+", num: 24, suffix: "k", label: "New & unique customers using alterations (1 mo after launch)" },
  { prefix: "+", num: 1.63, suffix: "%", label: "Overall conversion" },
  { prefix: "+$", num: 1.4, suffix: "M", label: "EBIT / Profitability over the year" },
];

function AnimatedMetric({ prefix, num, suffix, duration = 1.6 }: { prefix: string; num: number; suffix: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState("0");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting && !started) setStarted(true); },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    const decimals = num.toString().split(".")[1]?.length || 0;
    const startTime = performance.now();
    const durationMs = duration * 1000;

    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * num;
      setDisplay(current.toFixed(decimals));
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, [started, num, duration]);

  return <span ref={ref}>{prefix}{display}{suffix}</span>;
}

const teamMembers = [
  "Franklin Huynh (UX Designer)",
  "Aneesa Memon (Product Manager)",
  "Emily Hou (Technical Program Manager)",
  "Tiffany Clark (UX Researcher)",
  "Surabhi Sakhalkar (UX Researcher)",
  "Annelise Schuler (UX Researcher)",
  "Lianne Minnis (UX Content Design)",
  "Tai Ho (Engineer)",
  "Chelsea Carr (Engineer)",
  "Seth Root (Engineer)",
  "Alan Long (Engineer)",
  "Ashley Zammitt (UX Design Manager)",
];

export default function NordstromStoresServices() {
  const [copied, setCopied] = useState(false);
  function copyEmail() {
    navigator.clipboard.writeText("frankhuynhs@gmail.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0a0a0a] font-sans text-zinc-100">
      <CustomCursor />
      <Starfield subtle />
      <GridSpotlight />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-4xl px-5 sm:px-6 lg:px-8">
        <ScrollReveal>
        {/* Hero */}
        <section className="pt-32 pb-10 sm:pt-40 sm:pb-14">
          <p className="text-base sm:text-lg text-[#b3b3b3]">Nordstrom – Stores &amp; Services</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-[#f5f5f5] sm:text-4xl md:text-5xl">
            Helping customers understand the benefits we offer is essential to Nordstrom&apos;s exceptional service
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-7 text-[#b3b3b3] sm:text-lg">
            Leadership wants to shift some of the fulfillment load back to our stores and welcome customers back following the online shopping surges during the pandemic.
          </p>
        </section>

        {/* Metrics */}
        <section className="pb-10 sm:pb-10">
          <div className="grid grid-cols-3 gap-2 sm:gap-6">
            {metrics.map((m, i) => (
              <div key={i} className="rounded-2xl bg-[#222222] p-3 sm:p-6">
                <p className="text-lg font-bold text-green-400 sm:text-3xl">
                  <AnimatedMetric prefix={m.prefix} num={m.num} suffix={m.suffix} />
                </p>
                <p className="mt-1 text-xs leading-4 text-[#888] sm:mt-2 sm:text-sm sm:leading-5">{m.label}</p>
              </div>
            ))}
          </div>
          <div data-no-reveal className="relative left-1/2 -translate-x-1/2 mt-8 w-full sm:w-[85vw]">
            <NordstromHero />
          </div>
        </section>

        {/* Project Details */}
        <section className="py-10 sm:py-14">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div>
              <p className="text-sm font-bold text-[#888]">Role</p>
              <p className="mt-1 text-base text-[#f5f5f5]">Designer</p>
            </div>
            <div>
              <p className="text-sm font-bold text-[#888]">Domain</p>
              <p className="mt-1 text-base text-[#f5f5f5]">Fulfillment &amp; Returns</p>
            </div>
            <div>
              <p className="text-sm font-bold text-[#888]">Date</p>
              <p className="mt-1 text-base text-[#f5f5f5]">2023</p>
            </div>
            <div>
              <p className="text-sm font-bold text-[#888]">Responsibilities</p>
              <p className="mt-1 text-base text-[#f5f5f5]">Discovery, Journeys, Strategy, Research, Testing, UX, Execution</p>
            </div>
          </div>
        </section>

        {/* Discovery */}
        <section className="py-10 sm:py-14">
          <p className="text-sm font-bold uppercase tracking-wider text-[#888]">Discovery</p>
          <h2 className="mt-4 text-2xl font-bold text-[#f5f5f5] sm:text-3xl">
            Customer problem – many customers do not understand how coming into their local Nordstrom store may fit into the picture when shopping digitally
          </h2>

          <div data-stagger className="mt-14 flex items-end gap-4">
            <div className="group/img1 flex-1">
              <p className="mb-1 text-center text-lg font-bold text-[#f5f5f5]">Low discovery</p>
              <p className="mb-3 text-center text-sm text-[#b3b3b3]">Store info and services are buried</p>
              <Image src="/projects/nordstrom-stores/problem-1.webp" alt="Store info buried below promotions on the old home screen" width={760} height={1556} sizes="300px" className="mx-auto mt-6 w-[88%] max-w-[300px]" />
            </div>
            <div className="group/img2 flex-1">
              <p className="mb-1 text-center text-lg font-bold text-[#f5f5f5]">Dead ends</p>
              <p className="mb-3 text-center text-sm text-[#b3b3b3]">Missing tablestake details and booking options</p>
              <Image src="/projects/nordstrom-stores/problem-2.webp" alt="A long list of services with no details or way to book" width={760} height={1556} sizes="300px" className="mx-auto mt-6 w-[88%] max-w-[300px]" />
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-10">
            <div data-stagger>
              <h3 className="text-2xl font-bold text-[#f5f5f5] sm:text-3xl">Most of our customers already have a store nearby</h3>
              <p className="mt-3 text-base leading-7 text-[#b3b3b3]">
                This presents a huge opportunity to target our app customer segments first, who are usually our most loyal customers and most likely to go to our stores and use our services.
              </p>
              <div className="mt-8">
                <ReachMap />
              </div>
            </div>
            <div data-stagger>
              <h3 className="text-2xl font-bold text-[#f5f5f5] sm:text-3xl">Yet most consumers aren&apos;t aware of the services we have to offer at our stores</h3>
              <p className="mt-3 text-base leading-7 text-[#b3b3b3]">
                Our goal is to have at least 30% of consumers aware of the services we have to offer.
              </p>
              <div className="mt-8">
                <ServiceAwareness />
              </div>
            </div>
          </div>
        </section>

        {/* Vision */}
        <section className="py-10 sm:py-14">
          <p className="text-sm font-bold uppercase tracking-wider text-[#888]">Our vision</p>
          <h2 className="mt-4 text-2xl font-bold text-[#f5f5f5] sm:text-3xl">
            We want the customer to feel like they&apos;re being taken care of by a salesperson regardless of channel
          </h2>
          <div className="mt-8 overflow-hidden rounded-xl">
            <Image src="/projects/nordstrom-stores/laughing-2x.webp" alt="A Nordstrom salesperson and a customer laughing while trying on boots" width={1920} height={1280} className="w-full" unoptimized />
          </div>

          <div className="mt-12 rounded-2xl bg-[#222222] p-6 sm:p-8">
            <h3 className="text-lg font-bold text-[#f5f5f5]">Hypothesis</h3>
            <p className="mt-3 text-base leading-7 text-[#b3b3b3]">
              By dedicating a tab to make it easy for customers to find store information, set a store, and find relevant items and services, it will lead to more customer engagement with the brand.
            </p>
          </div>
        </section>

        {/* Alignment */}
        <section className="py-10 sm:py-14">
          <p className="text-sm font-bold uppercase tracking-wider text-[#888]">Alignment</p>
          <h2 className="mt-4 text-2xl font-bold text-[#f5f5f5] sm:text-3xl">
            There were two competing agendas with the customer and business that meant leading with a tab labeled Services or Stores
          </h2>

          {/* Visual comparison */}
          <div data-stagger className="relative mt-14 flex gap-3 sm:gap-5">
            {/* Option A */}
            <div className="group/optA flex min-w-0 flex-1 flex-col items-center">
              {/* Tab label preview */}
              <div className="mb-6 flex items-center gap-2 rounded-full border border-zinc-700/50 px-4 py-1.5">
                <span className="text-xs font-bold tracking-wider text-[#f5f5f5]">TAB:</span>
                <span className="text-xs font-medium text-[#b3b3b3]">&quot;Stores&quot;</span>
              </div>
              {/* Phone mockup */}
              <TabWireframe tab="Stores" />
              {/* Pros & Cons */}
              <div className="mt-6 flex w-full flex-col gap-2">
                <div className="flex items-center gap-2 rounded-lg bg-emerald-500/8 px-3 py-2">
                  <span className="block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span className="text-xs leading-5 text-[#b3b3b3]">Happy path oriented</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-emerald-500/8 px-3 py-2">
                  <span className="block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span className="text-xs leading-5 text-[#b3b3b3]">Immediate access to store info</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-red-500/8 px-3 py-2">
                  <span className="block h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                  <span className="text-xs leading-5 text-[#b3b3b3]">Services not expected under &quot;Stores&quot;</span>
                </div>
              </div>
            </div>

            {/* VS divider */}
            <div className="flex flex-col items-center justify-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-700/50 bg-[#222]">
                <span className="text-xs font-bold tracking-wider text-zinc-400">VS</span>
              </div>
            </div>

            {/* Option B */}
            <div className="group/optB flex min-w-0 flex-1 flex-col items-center">
              {/* Tab label preview */}
              <div className="mb-6 flex items-center gap-2 rounded-full border border-zinc-700/50 px-4 py-1.5">
                <span className="text-xs font-bold tracking-wider text-[#f5f5f5]">TAB:</span>
                <span className="text-xs font-medium text-[#b3b3b3]">&quot;Services&quot;</span>
              </div>
              {/* Phone mockup */}
              <TabWireframe tab="Services" />
              {/* Pros & Cons */}
              <div className="mt-6 flex w-full flex-col gap-2">
                <div className="flex items-center gap-2 rounded-lg bg-emerald-500/8 px-3 py-2">
                  <span className="block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span className="text-xs leading-5 text-[#b3b3b3]">Services highly discoverable (biz goal)</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-red-500/8 px-3 py-2">
                  <span className="block h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                  <span className="text-xs leading-5 text-[#b3b3b3]">Store info not expected under &quot;Services&quot;</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-red-500/8 px-3 py-2">
                  <span className="block h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                  <span className="text-xs leading-5 text-[#b3b3b3]">Limited content in cold start</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Design */}
        <section className="py-10 sm:py-14">
          <p className="text-sm font-bold uppercase tracking-wider text-[#888]">Design</p>
          <h2 className="mt-4 text-2xl font-bold text-[#f5f5f5] sm:text-3xl">
            Building convenience and connection
          </h2>

          <div className="mt-8 overflow-hidden rounded-xl">
            <Image src="/projects/nordstrom-stores/stores-design.png" alt="Convenience and connection design" width={1920} height={1080} className="w-full" quality={90} />
          </div>

          <div className="mt-14 flex flex-col gap-10">
            <div data-stagger>
              <h3 className="text-2xl font-bold text-[#f5f5f5] sm:text-3xl">Building convenience towards pickup</h3>
              <p className="mt-3 text-base leading-7 text-[#b3b3b3]">
                Our long term goal for the new tab will be to provide convenience for our customers. Customers want to engage with their pickup and purchase experience to be efficient and convenient.
              </p>
              <div className="mt-6 overflow-hidden rounded-xl sm:relative sm:left-1/2 sm:w-[75vw] sm:-translate-x-1/2">
                <Image src="/projects/nordstrom-stores/next.png" alt="Pickup experience next steps" width={1920} height={1080} className="w-full" quality={90} />
              </div>
            </div>
            <div data-stagger>
              <h3 className="text-2xl font-bold text-[#f5f5f5] sm:text-3xl">Building connection to our services and brand</h3>
              <p className="mt-3 text-base leading-7 text-[#b3b3b3]">
                We want to ensure that customers are connected to our brands and can engage with them to look good and feel their best. These features will allow customers to engage with services and promotions.
              </p>
              <div className="mt-6 flex flex-col gap-4 sm:relative sm:left-1/2 sm:w-[75vw] sm:-translate-x-1/2">
                <div className="overflow-hidden rounded-xl">
                  <Image src="/projects/nordstrom-stores/next2.png" alt="Services and brand connection 1" width={1920} height={1080} className="w-full" quality={90} />
                </div>
                <div className="overflow-hidden rounded-xl">
                  <Image src="/projects/nordstrom-stores/next3.png" alt="Services and brand connection 2" width={1920} height={1080} className="w-full" quality={90} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Research */}

        {/* Results */}
        <section className="py-10 sm:py-14">
          <p className="text-sm font-bold uppercase tracking-wider text-[#888]">Results</p>
          <h2 className="mt-4 text-2xl font-bold text-[#f5f5f5] sm:text-3xl">
            Design impact
          </h2>
          <p className="mt-4 text-base leading-7 text-[#b3b3b3]">
            We migrated our existing Store Hub experience from the home page widget as a new tab, offering a bigger presence of our digital and in-store services offerings and building upon our vision of convenience and connection for our customers.
          </p>
          <div data-stagger className="mt-8 grid grid-cols-3 gap-2 sm:gap-6">
            {metrics.map((m, i) => (
              <div key={i} className="rounded-2xl bg-[#222222] p-3 sm:p-6">
                <p className="text-lg font-bold text-green-400 sm:text-3xl">
                  <AnimatedMetric prefix={m.prefix} num={m.num} suffix={m.suffix} />
                </p>
                <p className="mt-1 text-xs leading-4 text-[#888] sm:mt-2 sm:text-sm sm:leading-5">{m.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Team */}
        <section className="pt-10 pb-10 sm:pt-14 sm:pb-14">
          <h2 className="text-2xl font-bold text-[#f5f5f5] sm:text-3xl">
            The team behind the magic
          </h2>
          <div className="mt-6 hidden flex-wrap gap-3 sm:flex">
            {teamMembers.map((member, i) => (
              <span key={i} className="rounded-full bg-[#222222] px-4 py-2 text-sm text-[#b3b3b3]">
                👤 {member}
              </span>
            ))}
          </div>
          <div className="mt-6 -mx-5 overflow-x-auto sm:hidden" style={{ scrollbarWidth: "none", WebkitOverflowScrolling: "touch" }}>
            <div className="grid grid-rows-2 grid-flow-col gap-2 px-5 w-max">
              {teamMembers.map((member, i) => (
                <span key={i} className="whitespace-nowrap rounded-full bg-[#222222] px-4 py-2 text-sm text-[#b3b3b3]">
                  👤 {member}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Up Next */}
        <section className="py-10 sm:py-14">
          <h2 className="text-2xl font-bold text-[#f5f5f5] sm:text-3xl">Up next</h2>
          <div className="mt-8">
            <ProjectCard
              title="GenAI Comparison"
              href="/projects/walmart-genai-comparison"
              tags={["Walmart • 2024"]}
              metrics={["↑ 2.6% add to cart / visitor", "↑ 1.1% first time buyer conversion", "↓ 1.8% session cart removal", "↑ 12.8% re-engagement"]}
              videoSrc="/highlights/comparison-reel.mp4"
              variant="featured"
            />
          </div>
        </section>
        </ScrollReveal>
      </main>

      <footer className="relative z-10 -mt-2 py-6 sm:-mt-2 sm:py-8">
        <div className="mx-auto max-w-4xl px-5 sm:px-6 lg:px-8 text-center">
          <p className="text-base sm:text-lg text-[#b3b3b3]">Like what you see?</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#f5f5f5] sm:text-4xl md:text-5xl">
            Drop me a line!
          </h2>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link
              href="/about"
              className="liquid-glass inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-zinc-300 transition-all duration-300 hover:scale-105 hover:text-white"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M20 21a8 8 0 0 0-16 0" /></svg>
              About
            </Link>
            <button
              onClick={copyEmail}
              className="liquid-glass inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-zinc-300 transition-all duration-300 hover:scale-105 hover:text-white"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
              {copied ? "Copied!" : "Copy email"}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
