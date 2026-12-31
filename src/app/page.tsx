import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { constructMetadata } from "@/lib/seo";
import { HomeJsonLd } from "@/components/seo/json-ld";
import { publicPath } from "@/lib/paths";
import { LandingHero } from "@/components/marketing/landing-hero";
import { EmptyState } from "@/components/home/empty-state";
import {
    FORMAT_DESCRIPTIONS,
    FORMAT_SLUGS,
    PUBLIC_FORMATS,
    formatLabel,
    formatsForPublicListing,
} from "@/lib/constants/formats";

export const metadata = constructMetadata({
    title: "Today Decode — Independent Research and Analysis",
    description: "Independent research and analysis on geopolitics, the global economy, and public policy.",
    path: "/",
});

type ArticleCard = {
    id: string;
    title: string;
    slug: string;
    summary: string;
    format: string;
    publishedAt: Date;
    featuredImage: string | null;
    author: { name: string } | null;
    category: { name: string; slug: string } | null;
};

function formatDate(value: Date) {
    return new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(value);
}

function ArticlePreview({ article, featured = false }: { article: ArticleCard; featured?: boolean }) {
    const href = publicPath(article.category?.slug, article.slug);
    return (
        <Link
            href={href}
            className="group block rounded-2xl border border-border bg-card p-6 hover:border-[#22D3EE]/40 transition-colors"
        >
            <p className="text-xs uppercase tracking-widest text-[#22D3EE]">
                {formatLabel(article.format)}
                {article.category?.name ? ` · ${article.category.name}` : ""}
            </p>
            <h3 className={`mt-3 font-semibold text-foreground group-hover:text-white ${featured ? "text-2xl md:text-3xl leading-tight" : "text-lg leading-snug"}`}>
                {article.title}
            </h3>
            {article.summary && (
                <p className={`mt-3 text-muted-foreground leading-relaxed ${featured ? "text-base" : "text-sm line-clamp-3"}`}>
                    {article.summary}
                </p>
            )}
            <p className="mt-4 text-xs text-slate-500">
                {article.author?.name || "Today Decode"} · {formatDate(article.publishedAt)}
            </p>
        </Link>
    );
}

export default async function Page() {
    let featured: ArticleCard | null = null;
    let latest: ArticleCard[] = [];
    let topics: Array<{ id: string; name: string; slug: string; description: string | null; count: number }> = [];
    let formatCounts: Record<string, number> = {};

    try {
        const [featuredArticle, latestArticles, categories, groupedFormats] = await Promise.all([
            prisma.article.findFirst({
                where: { status: "PUBLISHED", isFeatured: true },
                orderBy: { publishedAt: "desc" },
                include: {
                    author: { select: { name: true } },
                    category: { select: { name: true, slug: true } },
                },
            }),
            prisma.article.findMany({
                where: { status: "PUBLISHED" },
                orderBy: { publishedAt: "desc" },
                take: 7,
                include: {
                    author: { select: { name: true } },
                    category: { select: { name: true, slug: true } },
                },
            }),
            prisma.category.findMany({
                where: { isVisible: true, parentId: null },
                orderBy: { order: "asc" },
                include: {
                    _count: {
                        select: { articles: { where: { status: "PUBLISHED" } } },
                    },
                },
            }),
            prisma.article.groupBy({
                by: ["format"],
                where: { status: "PUBLISHED" },
                _count: { format: true },
            }),
        ]);

        const lead = featuredArticle || latestArticles[0] || null;
        featured = lead;
        latest = latestArticles.filter((article) => article.id !== lead?.id).slice(0, 6);
        topics = categories.map((category) => ({
            id: category.id,
            name: category.name,
            slug: category.slug,
            description: category.description,
            count: category._count.articles,
        }));
        formatCounts = Object.fromEntries(
            groupedFormats.map((row) => [row.format, row._count.format]),
        );
    } catch (error) {
        console.error("Homepage data unavailable:", error);
    }

    return (
        <div className="flex flex-col w-full min-h-full bg-background text-foreground">
            <HomeJsonLd />
            <LandingHero />

            <main className="w-full">
                <div className="max-w-6xl mx-auto px-6 py-16 space-y-20">
                    <section className="space-y-6">
                        <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
                            <h2 className="text-2xl font-semibold tracking-tight">Featured analysis</h2>
                        </div>
                        {featured ? (
                            <ArticlePreview article={featured} featured />
                        ) : (
                            <EmptyState
                                title="No featured analysis yet"
                                description="The lead essay will appear here once the first article is published."
                            />
                        )}
                    </section>

                    <section className="space-y-6">
                        <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
                            <h2 className="text-2xl font-semibold tracking-tight">Latest analysis</h2>
                        </div>
                        {latest.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {latest.map((article) => (
                                    <ArticlePreview key={article.id} article={article} />
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                title="No analysis published yet"
                                description="New research, commentary, and briefs will be listed here as they are published."
                            />
                        )}
                    </section>

                    <section className="space-y-6">
                        <div className="border-b border-border pb-4">
                            <h2 className="text-2xl font-semibold tracking-tight">Research by topic</h2>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Browse the institute’s research programmes.
                            </p>
                        </div>
                        {topics.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {topics.map((topic) => (
                                    <Link
                                        key={topic.id}
                                        href={publicPath(topic.slug)}
                                        className="rounded-2xl border border-border bg-card p-5 hover:border-[#22D3EE]/40 transition-colors"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <h3 className="font-semibold text-foreground">{topic.name}</h3>
                                            <span className="text-xs text-slate-500 shrink-0">
                                                {topic.count} {topic.count === 1 ? "article" : "articles"}
                                            </span>
                                        </div>
                                        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                                            {topic.description || "Research and analysis on this topic will appear here."}
                                        </p>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                title="Topics will be listed here"
                                description="Research programmes will appear once topics are available."
                            />
                        )}
                    </section>

                    <section className="space-y-6">
                        <div className="border-b border-border pb-4">
                            <h2 className="text-2xl font-semibold tracking-tight">Formats</h2>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Browse publications by the form they take.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {PUBLIC_FORMATS.map((format) => {
                                const count = formatsForPublicListing(format).reduce(
                                    (sum, key) => sum + (formatCounts[key] || 0),
                                    0,
                                );
                                return (
                                    <Link
                                        key={format}
                                        href={`/formats/${FORMAT_SLUGS[format]}/`}
                                        className="rounded-2xl border border-border bg-card p-5 hover:border-[#22D3EE]/40 transition-colors"
                                    >
                                        <h3 className="font-semibold text-foreground">{formatLabel(format)}</h3>
                                        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                                            {FORMAT_DESCRIPTIONS[format]}
                                        </p>
                                        <p className="mt-4 text-xs text-slate-500">
                                            {count} {count === 1 ? "article" : "articles"}
                                        </p>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>

                    <section className="rounded-3xl border border-border bg-card px-8 py-10 md:px-12">
                        <p className="text-xs uppercase tracking-widest text-[#22D3EE]">About our research</p>
                        <h2 className="mt-3 text-2xl md:text-3xl font-semibold tracking-tight">
                            Independent analysis for readers who need a clear account of world affairs.
                        </h2>
                        <p className="mt-4 text-muted-foreground leading-relaxed max-w-3xl">
                            Today Decode publishes research, commentary, and policy analysis. Our work is written for
                            policymakers, scholars, and informed readers, and it is reviewed before publication.
                        </p>
                        <div className="mt-6 flex flex-wrap gap-4">
                            <Link
                                href="/about-us/"
                                className="text-sm font-medium text-foreground border border-border px-4 py-2 rounded-lg hover:border-[#22D3EE]/50"
                            >
                                About the institute
                            </Link>
                            <Link
                                href="/methodology/"
                                className="text-sm font-medium text-foreground border border-border px-4 py-2 rounded-lg hover:border-[#22D3EE]/50"
                            >
                                How we work
                            </Link>
                            <Link
                                href="/contributors/submit/"
                                className="text-sm font-medium text-foreground border border-border px-4 py-2 rounded-lg hover:border-[#22D3EE]/50"
                            >
                                Contribute
                            </Link>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}
