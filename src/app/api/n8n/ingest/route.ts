import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { SITE_URL } from '@/lib/seo';
import { slugify, slugifyArticle } from '@/lib/slugify';

const N8N_SECRET = process.env.N8N_INGEST_SECRET;

function authorize(req: NextRequest) {
    const secret = req.headers.get('x-n8n-secret');
    return secret === N8N_SECRET;
}

export async function GET(req: NextRequest) {
    if (!authorize(req)) {
        return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }
    return NextResponse.json({ status: "ok" });
}

export async function POST(req: NextRequest) {
    if (!authorize(req)) {
        return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    try {
        const body = await req.json();

        // Helper to normalize empty JSON from N8N
        function normalizeJsonField(value: any) {
            if (value === null || value === undefined) return null;
            if (Array.isArray(value) && value.length === 0) return null;
            if (typeof value === 'object' && Object.keys(value).length === 0) return null;
            return value;
        }

        const VALID_FORMATS = [
            'POLICY_BRIEF', 'STRATEGIC_REPORT', 'COMMENTARY',
            'SCENARIO_ANALYSIS', 'RISK_ASSESSMENT', 'DATA_INSIGHT',
            'ANNUAL_OUTLOOK', 'POLICY_TOOLKIT', 'NEWS_BRIEF', 'CURRENT_AFFAIRS'
        ];

        const {
            id,
            title,
            summary,
            content,
            format: rawFormat,
            categoryId,
            authorId,
            slug: providedSlug,
            onPageLead,
            region = "GLOBAL",
            riskLevel = "MEDIUM",
            riskScore = 50,
            impactScore = 50,
            confidenceScore,
            featuredImage,
            featuredImageAlt,
            metaTitle,
            metaDescription,
            directAnswer,
            faqData,
            structuredData,
            scenarios,
            auditNodes,
            researchArchive,
            sourceUrls = [],
            tags = [],
            locale = "en",
            isPremium = false,
            status = 'DRAFT'
        } = body;

        // 1. Mandatory Validation
        if (!title || !summary || !content || !categoryId) {
            return NextResponse.json({ error: "Missing required institutional fields." }, { status: 400 });
        }

        // Normalize format
        const normalizedFormat = rawFormat === "CURRENT_AFFAIRS" ? "NEWS_BRIEF" : rawFormat;
        const format = VALID_FORMATS.includes(normalizedFormat) && normalizedFormat !== "POLICY_TOOLKIT"
            ? normalizedFormat
            : "COMMENTARY";

        // 2. Author Resolution
        let finalAuthorId = authorId;
        if (!finalAuthorId) {
            const aiAuthor = await prisma.author.findUnique({
                where: { slug: 'the-desk' }
            });
            if (!aiAuthor) {
                return NextResponse.json({ error: "The Desk author not found." }, { status: 500 });
            }
            finalAuthorId = aiAuthor.id;
        }

        // 3. Category Validation
        const category = await prisma.category.findUnique({
            where: { id: categoryId }
        });
        if (!category) {
            return NextResponse.json({ error: "That topic does not exist." }, { status: 400 });
        }

        // 4. Slug generation. Updates keep the stored slug so indexed URLs do not move.
        let slug: string;
        if (id) {
            const existingArticle = await prisma.article.findUnique({
                where: { id },
                select: { slug: true },
            });
            if (!existingArticle) {
                return NextResponse.json({ error: "Article not found." }, { status: 404 });
            }
            slug = existingArticle.slug;
        } else {
            slug = providedSlug ? slugify(String(providedSlug)) : slugifyArticle(title);
            const existing = await prisma.article.findFirst({ where: { slug } });
            if (existing) {
                slug = slug.replace(/\/$/, `-${Date.now()}/`);
            }
        }

        // 5. Reading Time Calculation
        const wordCount = content.trim().split(/\s+/).length;
        const readingTime = Math.ceil(wordCount / 238);

        // 6. Article Data Preparation
        const articleData = {
            title,
            slug,
            summary,
            content,
            onPageLead: onPageLead || summary?.substring(0, 200),
            format,
            status,
            isFeatured: false,
            isFeaturedScenario: false,
            region,
            riskLevel,
            riskScore: Number(riskScore),
            impactScore: Number(impactScore),
            confidenceScore: confidenceScore ? Number(confidenceScore) : null,
            featuredImage,
            featuredImageAlt,
            readingTime,
            metaTitle: metaTitle || title,
            metaDescription: metaDescription || summary?.substring(0, 160),
            directAnswer,
            faqData: normalizeJsonField(faqData),
            structuredData: normalizeJsonField(structuredData),
            scenarios: normalizeJsonField(scenarios),
            auditNodes: normalizeJsonField(auditNodes),
            researchArchive: normalizeJsonField(researchArchive),
            sourceUrls,
            tags,
            locale,
            isPremium,
            authorId: finalAuthorId,
            categoryId,
            publishedAt: status === 'PUBLISHED' ? new Date() : undefined,
        };

        let article;
        let action;

        if (body.id) {
            // UPDATE existing article
            article = await prisma.article.update({
                where: { id: body.id },
                data: articleData,
            });
            action = 'updated';
        } else {
            // CREATE new article
            article = await prisma.article.create({
                data: articleData,
            });
            action = 'created';
        }



        const adminUrl = `${process.env.NEXTAUTH_URL || ''}/admin/articles/edit/${article.id}`;

        return NextResponse.json({
            success: true,
            action: action,
            articleId: article.id,
            slug: article.slug,
            adminUrl: `${SITE_URL}/admin/articles/${article.id}/`,
            message: `Content dispatch ${action} successfully as ${article.status}.`
        }, { status: 200 });

    } catch (error: any) {
        console.error("Ingestion Failure:", error);
        return NextResponse.json({
            success: false,
            error: "Could not save the article.",
            details: error.message
        }, { status: 500 });
    }
}
