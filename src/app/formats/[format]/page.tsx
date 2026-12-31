import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { constructMetadata } from "@/lib/seo";
import { publicPath } from "@/lib/paths";
import { EmptyState } from "@/components/home/empty-state";
import {
    FORMAT_DESCRIPTIONS,
    FORMAT_SLUGS,
    formatLabel,
    formatsForPublicListing,
    publicFormatFromSlug,
} from "@/lib/constants/formats";

export async function generateMetadata({ params }: { params: Promise<{ format: string }> }) {
    const { format } = await params;
    const publicFormat = publicFormatFromSlug(format);
    if (!publicFormat) {
        return constructMetadata({
            title: "Page Not Found",
            path: `/formats/${format}/`,
            noIndex: true,
        });
    }

    return constructMetadata({
        title: formatLabel(publicFormat),
        description: FORMAT_DESCRIPTIONS[publicFormat],
        path: `/formats/${FORMAT_SLUGS[publicFormat]}/`,
    });
}

export default async function FormatPage({ params }: { params: Promise<{ format: string }> }) {
    const { format } = await params;
    const publicFormat = publicFormatFromSlug(format);
    if (!publicFormat) notFound();

    let articles: Array<{
        id: string;
        title: string;
        slug: string;
        summary: string;
        publishedAt: Date;
        category: { name: string; slug: string };
        author: { name: string };
    }> = [];

    try {
        articles = await prisma.article.findMany({
            where: {
                status: "PUBLISHED",
                format: { in: formatsForPublicListing(publicFormat) as any },
            },
            orderBy: { publishedAt: "desc" },
            include: {
                category: { select: { name: true, slug: true } },
                author: { select: { name: true } },
            },
        });
    } catch (error) {
        console.error("Format page unavailable:", error);
    }

    return (
        <div className="max-w-6xl mx-auto px-6 py-16 space-y-10">
            <div className="space-y-3">
                <Link href="/formats/" className="text-xs uppercase tracking-widest text-[#22D3EE]">
                    Formats
                </Link>
                <h1 className="text-4xl font-semibold tracking-tight">{formatLabel(publicFormat)}</h1>
                <p className="text-muted-foreground max-w-2xl leading-relaxed">
                    {FORMAT_DESCRIPTIONS[publicFormat]}
                </p>
            </div>

            {articles.length > 0 ? (
                <div className="space-y-4">
                    {articles.map((article) => (
                        <Link
                            key={article.id}
                            href={publicPath(article.category.slug, article.slug)}
                            className="block rounded-2xl border border-border bg-card p-6 hover:border-[#22D3EE]/40 transition-colors"
                        >
                            <p className="text-xs uppercase tracking-widest text-slate-500">{article.category.name}</p>
                            <h2 className="mt-2 text-xl font-semibold">{article.title}</h2>
                            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{article.summary}</p>
                            <p className="mt-3 text-xs text-slate-500">{article.author.name}</p>
                        </Link>
                    ))}
                </div>
            ) : (
                <EmptyState
                    title={`No ${formatLabel(publicFormat).toLowerCase()} articles yet`}
                    description="Published work in this format will be listed here."
                />
            )}
        </div>
    );
}
