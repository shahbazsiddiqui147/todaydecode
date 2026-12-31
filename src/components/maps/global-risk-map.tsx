"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ComposableMap, Geographies, Geography, ZoomableGroup } from "react-simple-maps";
import { cn } from "@/lib/utils";

const geoUrl = "https://raw.githubusercontent.com/lotusms/world-map-data/main/world.json";

/**
 * Optional country research supplied by a later country-pages feature.
 * The map stays usable when this map is empty.
 */
export type CountryResearch = {
    name?: string;
    href?: string;
    summary?: string;
};

interface GlobalRiskMapProps {
    /** ISO3 code to country research. Omit until country pages exist. */
    countries?: Record<string, CountryResearch>;
    isBackdrop?: boolean;
    onCountrySelect?: (iso: string, name: string) => void;
}

export function GlobalRiskMap({
    countries = {},
    isBackdrop = false,
    onCountrySelect,
}: GlobalRiskMapProps) {
    const [active, setActive] = useState<{ iso: string; name: string } | null>(null);
    const [isMobile, setIsMobile] = useState(false);
    const tooltipRef = useRef<HTMLDivElement>(null);
    const lastMousePos = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 1024);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const positionTooltip = (mx: number, my: number) => {
        const el = tooltipRef.current;
        if (!el) return;
        const width = window.innerWidth;
        const height = window.innerHeight;
        const tooltipWidth = 280;
        const tooltipHeight = 140;
        const x = mx + 20 + tooltipWidth > width ? mx - tooltipWidth - 14 : mx + 20;
        const y = my + 20 + tooltipHeight > height ? my - tooltipHeight - 14 : my + 20;
        el.style.transform = `translate(${x}px, ${y}px)`;
    };

    useEffect(() => {
        const move = (event: MouseEvent) => {
            lastMousePos.current = { x: event.clientX, y: event.clientY };
            positionTooltip(event.clientX, event.clientY);
        };
        window.addEventListener("mousemove", move);
        return () => window.removeEventListener("mousemove", move);
    }, []);

    useEffect(() => {
        if (!active) return;
        const { x, y } = lastMousePos.current;
        positionTooltip(x, y);
    }, [active?.iso]);

    const countryName = (geo: { id?: string; properties?: { name?: string; NAME?: string; ISO_A3?: string } }) => {
        const iso = geo.id || geo.properties?.ISO_A3 || "";
        return countries[iso]?.name || geo.properties?.name || geo.properties?.NAME || iso;
    };

    const selectCountry = (geo: { id?: string; properties?: { name?: string; NAME?: string; ISO_A3?: string } }) => {
        const iso = geo.id || geo.properties?.ISO_A3 || "";
        if (!iso) return;
        const name = countryName(geo);
        setActive({ iso, name });
        onCountrySelect?.(iso, name);
    };

    const research = active ? countries[active.iso] : undefined;

    return (
        <div
            className={cn(
                "relative w-full overflow-visible transition-colors duration-300",
                !isBackdrop ? "bg-card rounded-3xl border border-border" : "",
            )}
        >
            {!isBackdrop && (
                <div className="p-6 md:absolute md:top-6 md:left-6 z-10 bg-card/80 backdrop-blur-md md:rounded-2xl md:border md:border-white/5">
                    <h2 className="text-xl md:text-2xl font-semibold text-foreground tracking-tight">
                        World map
                    </h2>
                    <p className="text-sm text-muted-foreground mt-2 max-w-xs">
                        Country research is being prepared. Select a country to see what is available.
                    </p>
                </div>
            )}

            <div
                className={cn(
                    "relative aspect-video lg:aspect-[3/1] w-full border border-border/50 rounded-2xl overflow-hidden bg-[#0A0F1E]",
                    isBackdrop ? "border-0 rounded-none bg-transparent" : "",
                )}
            >
                <ComposableMap projectionConfig={{ scale: 140 }} className="w-full h-full">
                    <ZoomableGroup center={[0, 0]} zoom={1} minZoom={1} maxZoom={4}>
                        <Geographies geography={geoUrl}>
                            {({ geographies }: { geographies: Array<{ rsmKey: string; id?: string; properties?: { name?: string; NAME?: string; ISO_A3?: string } }> }) =>
                                geographies.map((geo) => {
                                    const iso = geo.id || geo.properties?.ISO_A3 || "";
                                    const isActive = active?.iso === iso;
                                    return (
                                        <Geography
                                            key={geo.rsmKey}
                                            geography={geo}
                                            onMouseEnter={() => {
                                                if (isMobile) return;
                                                selectCountry(geo);
                                            }}
                                            onMouseLeave={() => {
                                                if (!isMobile) setActive(null);
                                            }}
                                            onMouseDown={() => selectCountry(geo)}
                                            style={{
                                                default: {
                                                    fill: isActive ? "#334155" : "#1E293B",
                                                    stroke: "#334155",
                                                    strokeWidth: 0.5,
                                                    outline: "none",
                                                },
                                                hover: {
                                                    fill: "#475569",
                                                    stroke: "#94A3B8",
                                                    strokeWidth: 0.8,
                                                    outline: "none",
                                                    cursor: "pointer",
                                                },
                                                pressed: {
                                                    fill: "#64748B",
                                                    outline: "none",
                                                },
                                            }}
                                        />
                                    );
                                })
                            }
                        </Geographies>
                    </ZoomableGroup>
                </ComposableMap>
            </div>

            {active && typeof document !== "undefined" && createPortal(
                <div
                    ref={tooltipRef}
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        transform: "translate(0px, 0px)",
                        pointerEvents: research?.href ? "auto" : "none",
                        zIndex: 9999,
                    }}
                    className="bg-[#111827] border border-[#1E293B] p-4 rounded-2xl shadow-2xl w-[280px]"
                >
                    <p className="text-xs uppercase tracking-widest text-slate-400">Country</p>
                    <h3 className="text-lg font-semibold text-white mt-1">{active.name}</h3>
                    {research?.summary ? (
                        <p className="text-sm text-slate-300 mt-3 leading-relaxed">{research.summary}</p>
                    ) : (
                        <p className="text-sm text-slate-300 mt-3">Country research coming soon</p>
                    )}
                    {research?.href && (
                        <Link href={research.href} className="inline-block mt-3 text-sm text-[#22D3EE] hover:underline">
                            Read country research
                        </Link>
                    )}
                </div>,
                document.body,
            )}
        </div>
    );
}
