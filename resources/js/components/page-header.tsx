interface PageHeaderProps {
    eyebrow: string;
    title: string;
    description: string;
}

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
    return (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-none">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-emerald-700">{eyebrow}</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{description}</p>
        </section>
    );
}
