import { GlobalRiskMap } from "@/components/maps/global-risk-map";

export function LandingHero() {
    return (
        <section className="relative flex flex-col items-center justify-center pt-10 md:pt-16 pb-8 overflow-hidden bg-background">
            <div className="relative z-10 w-full flex flex-col items-center justify-center space-y-10 text-center">
                <div className="space-y-4 w-full px-6 border-b border-border/40 pb-8 md:pb-10">
                    <p className="text-xs uppercase tracking-[0.25em] text-[#22D3EE]">Independent research institute</p>
                    <h1 className="text-3xl md:text-5xl font-semibold text-foreground tracking-tight max-w-4xl mx-auto leading-tight">
                        Research and analysis on world affairs
                    </h1>
                    <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
                        Today Decode publishes independent work on geopolitics, the global economy, and public policy.
                    </p>
                </div>

                <div className="relative w-full px-4 md:px-8">
                    <div className="max-w-6xl mx-auto">
                        <GlobalRiskMap isBackdrop />
                    </div>
                </div>
            </div>
        </section>
    );
}
