import { Link } from '@inertiajs/react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(225,170,83,0.18),_transparent_28%),linear-gradient(180deg,_#f7f3e8_0%,_#f2efe2_38%,_#edf1e6_100%)] p-6 md:p-10">
            <div className="absolute inset-0 opacity-60">
                <div className="absolute -left-20 top-14 h-56 w-56 rounded-full bg-emerald-300/20 blur-3xl" />
                <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-amber-300/20 blur-3xl" />
                <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-lime-300/15 blur-3xl" />
            </div>

            <div className="relative w-full max-w-md">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col items-center gap-5 text-center">
                        <Link href={route('home')} className="flex flex-col items-center gap-3 font-medium">
                            <div className="mb-1 flex h-16 w-16 items-center justify-center overflow-hidden rounded-3xl border border-white/70 bg-white/80 shadow-[0_18px_50px_rgba(58,80,65,0.12)] backdrop-blur">
                                <img src="/logo-gcs.jpg" alt="Logo GCS" className="size-full object-cover" />
                            </div>
                            <span className="sr-only">{title}</span>
                        </Link>

                        <div className="space-y-2 text-center">
                            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-700">Intern Test App</p>
                            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
                            <p className="mx-auto max-w-sm text-sm leading-7 text-slate-600">{description}</p>
                        </div>
                    </div>

                    <div className="rounded-[2rem] border border-white/70 bg-white/78 p-6 shadow-[0_30px_90px_rgba(48,79,61,0.14)] backdrop-blur md:p-8">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
