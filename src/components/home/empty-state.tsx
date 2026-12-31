export function EmptyState({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 px-6 py-12 text-center">
            <p className="text-lg font-semibold text-foreground">{title}</p>
            <p className="mt-2 text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
                {description}
            </p>
        </div>
    );
}
