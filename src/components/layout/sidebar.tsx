"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Settings,
    ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { publicPath } from "@/lib/paths";

export function Sidebar({
    initialCategories = [],
    navigationItems = [],
}: {
    initialCategories?: any[];
    initialMetrics?: any;
    navigationItems?: any[];
}) {
    const pathname = usePathname();
    const { data: session } = useSession();
    const isAdmin = (session?.user as any)?.role === "ADMIN";
    const [categories, setCategories] = useState<any[]>(initialCategories);
    const [curatedNav, setCuratedNav] = useState<any[]>(navigationItems);

    useEffect(() => {
        if (initialCategories.length > 0) setCategories(initialCategories);
        if (navigationItems.length > 0) setCuratedNav(navigationItems);
    }, [initialCategories, navigationItems]);

    return (
        <div className="hidden md:flex w-72 flex-col bg-sidebar border-r border-border-slate overflow-y-auto overflow-x-hidden scrollbar-none">
            <div className="flex h-16 shrink-0 items-center px-6 border-b border-border-slate">
                <Link href="/" className="text-xl font-semibold tracking-tight text-sidebar-foreground">
                    Today Decode
                </Link>
            </div>

            <div className="flex flex-1 flex-col px-4 py-6 space-y-8">
                <nav className="flex-1 space-y-1">
                    <div className="text-xs font-medium text-slate-500 uppercase tracking-widest px-2 mb-3">
                        Topics
                    </div>
                    {categories.filter((category) => {
                        if (!category.parentId) return true;
                        return !categories.some((parent) => parent.id === category.parentId);
                    }).map((topic) => {
                        const topicHref = publicPath(topic.slug);
                        const isTopicActive = pathname.startsWith(topicHref);

                        return (
                            <div key={topic.id} className="space-y-1">
                                <div
                                    className={cn(
                                        "group flex items-center justify-between px-2 py-2.5 text-sm font-medium rounded-md transition-all",
                                        isTopicActive
                                            ? "bg-secondary/30 text-[#22D3EE]"
                                            : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
                                    )}
                                >
                                    <Link href={topicHref} className="flex items-center flex-1">
                                        {topic.name}
                                    </Link>
                                    {topic.children && topic.children.length > 0 && (
                                        <ChevronDown className={cn(
                                            "h-4 w-4 transition-transform",
                                            isTopicActive ? "rotate-0 text-[#22D3EE]" : "-rotate-90 opacity-50",
                                        )} />
                                    )}
                                </div>

                                {isTopicActive && topic.children && topic.children.length > 0 && (
                                    <div className="ml-8 space-y-1 border-l border-border-slate/50 pl-2 mt-1">
                                        {topic.children.map((child: any) => {
                                            const childHref = publicPath(topic.slug, child.slug);
                                            const isChildActive = pathname === childHref;

                                            return (
                                                <Link
                                                    key={child.id}
                                                    href={childHref}
                                                    className={cn(
                                                        "flex items-center px-3 py-1.5 text-xs rounded-sm transition-colors",
                                                        isChildActive
                                                            ? "bg-[#22D3EE]/10 text-slate-100"
                                                            : "text-slate-400 hover:bg-secondary/30 hover:text-slate-200",
                                                    )}
                                                >
                                                    {child.name}
                                                </Link>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    {categories.length === 0 && (
                        <div className="px-2 py-4 text-sm text-slate-500">
                            Topics will appear here.
                        </div>
                    )}
                    {curatedNav.length > 0 && (
                        <div className="pt-4 space-y-1">
                            {curatedNav.map((item) => (
                                <Link
                                    key={item.id || item.href}
                                    href={item.href}
                                    className="block px-2 py-2 text-sm text-muted-foreground hover:text-foreground"
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    )}
                </nav>

                <div className="pt-4 border-t border-border-slate space-y-2">
                    <Link href="/formats/" className="block px-2 py-2 text-sm text-muted-foreground hover:text-foreground">
                        Formats
                    </Link>
                    <Link href="/about-us/" className="block px-2 py-2 text-sm text-muted-foreground hover:text-foreground">
                        About our research
                    </Link>
                </div>

                {isAdmin && (
                    <div className="pt-4 border-t border-border-slate">
                        <div className="text-xs font-medium text-slate-500 uppercase tracking-widest px-2 mb-3">
                            Admin
                        </div>
                        <Link
                            href="/admin/"
                            className="group flex items-center px-2 py-2 text-sm font-medium text-muted-foreground rounded-md hover:bg-secondary/50 hover:text-foreground transition-colors"
                        >
                            <LayoutDashboard className="mr-3 h-4 w-4 shrink-0" />
                            Admin
                        </Link>
                        <Link
                            href="/settings/"
                            className="group flex items-center px-2 py-2 text-sm font-medium text-muted-foreground rounded-md hover:bg-secondary/50 hover:text-foreground transition-colors"
                        >
                            <Settings className="mr-3 h-4 w-4 shrink-0" />
                            Settings
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
