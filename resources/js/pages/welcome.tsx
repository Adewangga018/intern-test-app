import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Beaker, Factory, PackageCheck } from 'lucide-react';

const highlights = [
    {
        title: 'Purchase Order',
        description: 'Kelola kebutuhan bahan baku dan bahan penolong dengan nomor PO, harga, dan kuantitas terstruktur.',
        icon: PackageCheck,
    },
    {
        title: 'Good Receipt',
        description: 'Catat barang datang, cek kesesuaian terhadap PO, dan perbarui stok hanya dari kuantitas yang diterima baik.',
        icon: Beaker,
    },
    {
        title: 'Produksi & HPP',
        description: 'Hitung pemakaian material, bebankan overhead per liter, lalu hasilkan HPP per botol secara otomatis.',
        icon: Factory,
    },
];

const metrics = [
    { label: 'Bahan baku utama', value: '3' },
    { label: 'Bahan penolong', value: '3' },
    { label: 'Biaya overhead', value: '3' },
    { label: 'Output produk', value: '1L / botol' },
];

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Sistem Produksi" />

            <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(225,170,83,0.18),_transparent_28%),linear-gradient(180deg,_#f7f3e8_0%,_#f2efe2_38%,_#edf1e6_100%)] text-slate-900">
                <div className="absolute inset-0 opacity-50">
                    <div className="absolute -left-20 top-20 h-56 w-56 rounded-full bg-emerald-300/25 blur-3xl" />
                    <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-amber-300/20 blur-3xl" />
                    <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-lime-300/15 blur-3xl" />
                </div>

                <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-6 lg:px-10">
                    <header className="flex items-center justify-between gap-4 rounded-full border border-white/50 bg-white/60 px-4 py-3 shadow-[0_10px_40px_rgba(51,77,61,0.08)] backdrop-blur">
                        <div className="flex items-center gap-3">
                            <img src="/logo-gcs.jpg" alt="GCS" className="h-10 w-10 rounded-full object-cover ring-2 ring-white/80" />
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-700">Green Chemistry System</p>
                                <p className="text-sm font-medium text-slate-700">Produksi Pupuk Organik Cair</p>
                            </div>
                        </div>

                        <nav className="flex items-center gap-3">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex items-center gap-2 rounded-full bg-emerald-800 px-5 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
                                >
                                    Buka Dashboard
                                    <ArrowRight className="size-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link href={route('login')} className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white/70">
                                        Login
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="rounded-full border border-emerald-900/10 bg-white/80 px-4 py-2 text-sm font-medium text-emerald-900 transition hover:bg-white"
                                    >
                                        Register
                                    </Link>
                                </>
                            )}
                        </nav>
                    </header>

                    <main className="flex flex-1 items-center py-10 lg:py-6">
                        <section className="w-full space-y-8">

                            <div className="space-y-5">
                                <h1 className="max-w-5xl text-5xl leading-tight font-semibold tracking-tight text-slate-900 lg:text-7xl">
                                    Sistem produksi yang terasa <span className="text-emerald-800">organik</span>, terukur, dan siap menghitung HPP
                                </h1>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                {metrics.map((item) => (
                                    <div key={item.label} className="rounded-3xl border border-white/60 bg-white/70 p-5 shadow-[0_20px_50px_rgba(74,93,72,0.08)] backdrop-blur">
                                        <p className="text-3xl font-semibold text-emerald-900">{item.value}</p>
                                        <p className="mt-2 text-sm leading-6 text-slate-600">{item.label}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-4">
                                <Link
                                    href={auth.user ? route('dashboard') : route('login')}
                                    className="inline-flex items-center gap-2 rounded-full bg-emerald-800 px-6 py-3 text-sm font-medium text-white shadow-[0_12px_30px_rgba(35,84,62,0.28)] transition hover:bg-emerald-700"
                                >
                                    {auth.user ? 'Masuk ke Dashboard' : 'Masuk ke Aplikasi'}
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        </section>
                    </main>

                    <section id="fitur" className="grid gap-4 pb-10 md:grid-cols-3">
                        {highlights.map((item) => (
                            <article key={item.title} className="rounded-[1.75rem] border border-white/60 bg-white/72 p-6 shadow-[0_18px_50px_rgba(58,80,65,0.08)] backdrop-blur">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-800 text-white">
                                    <item.icon className="size-5" />
                                </div>
                                <h3 className="mt-5 text-xl font-semibold text-slate-900">{item.title}</h3>
                                <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
                            </article>
                        ))}
                    </section>
                </div>
            </div>
        </>
    );
}
