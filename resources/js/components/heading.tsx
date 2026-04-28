export default function Heading({ title, description }: { title: string; description?: string }) {
    return (
        <>
            <div className="mb-8 space-y-0.5">
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h2>
                {description && <p className="text-sm leading-7 text-slate-600">{description}</p>}
            </div>
        </>
    );
}
