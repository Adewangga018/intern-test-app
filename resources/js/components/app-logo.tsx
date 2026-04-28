export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-9 items-center justify-center overflow-hidden rounded-xl border border-white/70 bg-white shadow-[0_10px_24px_rgba(35,84,62,0.12)]">
                <img src="/logo-gcs.jpg" alt="GCS" className="size-full object-cover" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-none font-semibold">Intern Test App</span>
            </div>
        </>
    );
}
