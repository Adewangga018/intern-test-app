export default function HeadingSmall({ title, description }: { title: string; description?: string }) {
    return (
        <header>
            <h3 className="mb-0.5 text-lg font-semibold text-slate-900">{title}</h3>
            {description && <p className="text-sm leading-7 text-slate-600">{description}</p>}
        </header>
    );
}
