"use client";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Operacion, PropertyCard as Card } from "@/lib/properties/types";
import { activeFilterCount, applyFilters, facetCounts, filtersToQuery, OPERACION_EN, parseFilters, SORTS, type Filters, type SortKey } from "@/lib/properties/filters";
import { FEATURE_LABELS } from "@/lib/properties/normalize";
import { formatPrice, formatPriceShort } from "@/lib/format";
import { PropertyCard, PropertyCardSkeleton } from "@/components/property/PropertyCard";
import { Icon, WhatsAppIcon } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/Button";
import { BarrioList, FiltersPanel, MinPills, MoreFilters, PriceInputs, QuickToggles, TipoList, type FacetData } from "./FiltersPanel";
import { searchesStore, toast } from "@/lib/store";
import { track } from "@/lib/analytics";
import { waLink } from "@/lib/site";
import { openLead } from "@/components/cta/LeadModal";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false, loading: () => <div className="skeleton absolute inset-0" /> });

type View = "grid" | "list" | "map";

export function Listing({ items, locked = null }: { items: Card[]; locked?: Operacion | null }) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const f = useMemo(() => parseFilters(sp, { operacion: locked }), [sp, locked]);
  const [view, setView] = useState<View>("grid");
  const [drawer, setDrawer] = useState(false);
  const [hover, setHover] = useState<number | string | null>(null);
  const [pendingBbox, setPendingBbox] = useState<[number, number, number, number] | null>(null);
  const [changed, setChanged] = useState(false);
  const firstQuery = useRef(sp.toString());
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (sp.toString() !== firstQuery.current) setChanged(true);
  }, [sp]);

  useEffect(() => {
    try {
      const v = localStorage.getItem("bg:vista2") as View | null;
      if (v && ["grid", "list", "map"].includes(v)) setView(v);
    } catch {
      /* noop */
    }
  }, []);
  const changeView = (v: View) => {
    setView(v);
    try {
      localStorage.setItem("bg:vista2", v);
    } catch {}
    if (v === "map") requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const set = useCallback(
    (patch: Partial<Filters>) => {
      const next = { ...f, ...patch };
      const q = filtersToQuery(next, locked);
      startTransition(() => router.replace(`${pathname}${q ? `?${q}` : ""}`, { scroll: false }));
      track("search", { filtros: q || "ninguno" });
    },
    [f, locked, pathname, router]
  );
  const clear = () => startTransition(() => router.replace(pathname, { scroll: false }));

  const base = useMemo(() => (locked ? items.filter((p) => p.operacion === locked) : items), [items, locked]);
  const results = useMemo(() => applyFilters(items, f), [items, f]);
  const facets: FacetData = useMemo(() => {
    const c = facetCounts(items, f);
    const uniq = (arr: string[]) => [...new Set(arr)].sort((a, b) => a.localeCompare(b, "es"));
    const src = base.length ? base : items;
    return {
      ...c,
      allTipos: uniq(src.map((p) => p.tipo)),
      allBarrios: uniq(src.map((p) => p.zona)),
      allFeatures: [...new Set(src.flatMap((p) => p.features.map((x) => x.key)))].sort((a, b) => (c.features.get(b) ?? 0) - (c.features.get(a) ?? 0)),
    };
  }, [items, base, f]);
  const nActive = activeFilterCount(f, locked);
  const featured = useMemo(() => base.filter((p) => p.destacada).slice(0, 8), [base]);

  // Chips de filtros activos
  const chips: { label: string; remove: () => void }[] = [];
  f.tipos.forEach((t) => chips.push({ label: t, remove: () => set({ tipos: f.tipos.filter((x) => x !== t) }) }));
  f.barrios.forEach((t) => chips.push({ label: t, remove: () => set({ barrios: f.barrios.filter((x) => x !== t) }) }));
  if (f.dormitorios) chips.push({ label: `${f.dormitorios}+ dorm.`, remove: () => set({ dormitorios: null }) });
  if (f.banos) chips.push({ label: `${f.banos}+ baños`, remove: () => set({ banos: null }) });
  if (f.precioMin || f.precioMax) chips.push({ label: priceLabel(f), remove: () => set({ precioMin: null, precioMax: null }) });
  if (f.m2Min || f.m2Max) chips.push({ label: `${f.m2Min ?? 0}–${f.m2Max ?? "∞"} m²`, remove: () => set({ m2Min: null, m2Max: null }) });
  if (f.credito) chips.push({ label: "Con crédito", remove: () => set({ credito: false }) });
  if (f.emprendimiento) chips.push({ label: "Emprendimientos", remove: () => set({ emprendimiento: false }) });
  f.features.forEach((k) => chips.push({ label: FEATURE_LABELS[k] ?? k, remove: () => set({ features: f.features.filter((x) => x !== k) }) }));
  if (f.bbox) chips.push({ label: "Zona del mapa", remove: () => set({ bbox: null }) });

  // Título: "Casas en venta en Olivos" (sin cantidades)
  const opText = locked ? OPERACION_EN[locked] : "";
  const PLURAL: Record<string, string> = { Casa: "Casas", Departamento: "Departamentos", PH: "PH", Terreno: "Terrenos", Local: "Locales", Oficina: "Oficinas", Cochera: "Cocheras" };
  const tipoText = f.emprendimiento ? "Emprendimientos" : f.tipos.length === 1 ? (PLURAL[f.tipos[0]] ?? f.tipos[0]) : "Propiedades";
  const whereText = f.barrios.length ? ` en ${f.barrios.length > 2 ? `${f.barrios.slice(0, 2).join(", ")} y más` : f.barrios.join(" y ")}` : "";

  const saveSearch = () => {
    const q = filtersToQuery(f, null);
    searchesStore.set((prev) => [{ id: String(Date.now()), label: `${tipoText} ${opText}${whereText}`.trim(), query: q, path: pathname, alerta: true, createdAt: new Date().toISOString() }, ...prev].slice(0, 10));
    toast("Búsqueda guardada. Te avisamos cuando entre algo así.", { label: "Ver", href: "/inmobiliaria/favoritos#busquedas" });
  };

  const markers = useMemo(
    () => results.filter((p) => p.lat_aprox && p.lng_aprox).map((p) => ({ id: p.id, lat: p.lat_aprox!, lng: p.lng_aprox!, label: formatPriceShort(p.precio, p.moneda), href: p.href, title: p.titulo })),
    [results]
  );

  const emptyOperacion = locked && base.length === 0;
  const isMap = view === "map";

  return (
    <div className="pb-24 pt-28 lg:pt-36">
      <div className="container-x">
        <nav aria-label="Migas de pan" className="mb-4 text-[13px] text-gris-text">
          <Link href="/inmobiliaria" className="hover:text-ink">
            Inicio
          </Link>{" "}
          / <span className="text-ink">{locked ? `Propiedades ${OPERACION_EN[locked]}` : "Propiedades"}</span>
        </nav>
        <h1 className="text-h2 font-light" aria-live="polite">
          {tipoText} <span className="text-naranja-ink">{opText}</span>
          {whereText}
        </h1>
      </div>

      {/* Mini mapa: se expande a búsqueda por mapa */}
      {!isMap && !emptyOperacion && markers.length > 0 && (
        <div className="container-x mt-8">
          <button
            type="button"
            onClick={() => changeView("map")}
            className="group relative block h-36 w-full overflow-hidden rounded-[var(--radius-card)] bg-arena text-left ring-1 ring-ink/5 sm:h-44"
            aria-label="Abrir la búsqueda por mapa"
          >
            <MapView markers={markers} interactive={false} className="pointer-events-none absolute inset-0 transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.03]" ariaLabel="Vista previa del mapa" />
            <span className="absolute inset-0 bg-gradient-to-r from-crema/95 via-crema/50 to-transparent" />
            <span className="absolute inset-y-0 left-0 flex flex-col justify-center gap-3 p-6 sm:p-8">
              <span className="eyebrow text-naranja-text">Búsqueda por mapa</span>
              <span className="text-xl font-light tracking-tight sm:text-2xl">Explorá las propiedades en el mapa</span>
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-ink px-4 py-2 text-[13px] font-semibold text-white transition-colors group-hover:bg-naranja group-hover:text-ink">
                <Icon name="map" size={15} /> Abrir mapa
              </span>
            </span>
          </button>
        </div>
      )}

      {/* Barra de filtros (arriba, también en modo mapa) */}
      <div ref={top} className="container-x mt-6 scroll-mt-24">
        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden flex-wrap items-center gap-2 lg:flex">
            <Popover label="Tipo" active={f.tipos.length}>
              <div className="w-64">
                <TipoList f={f} set={set} facets={facets} />
              </div>
            </Popover>
            <Popover label="Barrio" active={f.barrios.length}>
              <div className="max-h-80 w-64 overflow-y-auto" data-lenis-prevent>
                <BarrioList f={f} set={set} facets={facets} />
              </div>
            </Popover>
            <Popover label="Precio" active={f.precioMin || f.precioMax ? 1 : 0} value={f.precioMin || f.precioMax ? priceLabel(f) : undefined}>
              <div className="w-80">
                <PriceInputs min={f.precioMin} max={f.precioMax} onCommit={(a, b) => set({ precioMin: a, precioMax: b })} />
              </div>
            </Popover>
            <Popover label="Dormitorios" active={f.dormitorios ? 1 : 0} value={f.dormitorios ? `${f.dormitorios}+ dorm.` : undefined}>
              <MinPills value={f.dormitorios} options={[1, 2, 3, 4]} onChange={(v) => set({ dormitorios: v })} />
            </Popover>
            <Popover label="Más filtros" active={(f.banos ? 1 : 0) + (f.m2Min || f.m2Max ? 1 : 0) + f.features.length} align="right">
              <div className="max-h-[60vh] w-80 overflow-y-auto pr-1" data-lenis-prevent>
                <MoreFilters f={f} set={set} facets={facets} />
              </div>
            </Popover>
            <span className="mx-1 h-6 w-px bg-ink/10" aria-hidden="true" />
            <QuickToggles f={f} set={set} locked={locked} />
          </div>

          {/* Mobile / tablet */}
          <button
            type="button"
            onClick={() => setDrawer(true)}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white lg:hidden"
            aria-haspopup="dialog"
          >
            <Icon name="filter" size={17} /> Filtros
            {nActive > 0 && <span className="grid size-5 place-items-center rounded-full bg-naranja text-[11px] text-ink">{nActive}</span>}
          </button>
          <QuickToggles f={f} set={set} locked={locked} className="lg:hidden" />

          <div className="ml-auto flex items-center gap-2">
            <label className="relative">
              <span className="sr-only">Ordenar por</span>
              <select
                value={f.orden}
                onChange={(e) => set({ orden: e.target.value as SortKey })}
                className="h-11 appearance-none rounded-full border border-ink/15 bg-white pl-4 pr-10 text-sm font-semibold outline-none focus:border-ink"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <Icon name="chevron-down" size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" />
            </label>
            <div role="radiogroup" aria-label="Vista" className="inline-flex rounded-full border border-ink/15 bg-white p-1">
              {(
                [
                  ["grid", "grid", "Grilla"],
                  ["list", "list", "Lista"],
                  ["map", "map", "Mapa"],
                ] as [View, string, string][]
              ).map(([v, icon, label]) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={view === v}
                  aria-label={label}
                  title={label}
                  onClick={() => changeView(v)}
                  className={clsx("relative grid size-9 place-items-center rounded-full transition-colors", view === v ? "text-white" : "text-ink/70 hover:text-ink")}
                >
                  {view === v && <motion.span layoutId="view-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  <Icon name={icon} size={17} className="relative" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chips */}
        <AnimatePresence initial={false}>
          {chips.length > 0 && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="flex flex-wrap items-center gap-2 pt-5">
                <AnimatePresence>
                  {chips.map((c) => (
                    <motion.button
                      layout
                      key={c.label}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      type="button"
                      onClick={c.remove}
                      aria-label={`Quitar filtro ${c.label}`}
                      className="inline-flex h-9 items-center gap-2 rounded-full bg-white pl-4 pr-2 text-[13px] font-semibold ring-1 ring-ink/10 hover:ring-ink"
                    >
                      {c.label}
                      <span className="grid size-5 place-items-center rounded-full bg-ink/5">
                        <Icon name="close" size={12} strokeWidth={2} />
                      </span>
                    </motion.button>
                  ))}
                </AnimatePresence>
                <button type="button" onClick={clear} className="ml-1 text-[13px] font-semibold text-naranja-text underline-offset-4 hover:underline">
                  Limpiar filtros
                </button>
                <button type="button" onClick={saveSearch} className="ml-auto inline-flex h-9 items-center gap-2 rounded-full px-3 text-[13px] font-semibold hover:bg-ink/5">
                  <Icon name="bell" size={15} /> Guardar búsqueda
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Resultados */}
      <div className={clsx("mt-8", isMap ? "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-8 lg:pl-[max(2.5rem,calc((100vw-96rem)/2+2.5rem))]" : "container-x")}>
        <div className={clsx("min-w-0", isMap && "max-lg:hidden")}>
          <h2 className="sr-only">Resultados</h2>
          {pending ? (
            <div className={clsx("grid gap-x-6 gap-y-12", isMap ? "sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3")}>
              {Array.from({ length: 6 }).map((_, i) => (
                <PropertyCardSkeleton key={i} />
              ))}
            </div>
          ) : results.length === 0 ? (
            emptyOperacion ? (
              <EmptyOperacion op={locked!} />
            ) : (
              <EmptyFilters onClear={clear} />
            )
          ) : (
            <div
              key={`${view}-${sp.toString()}`}
              className={clsx(changed && "stagger-in", view === "list" ? "grid gap-10" : "grid gap-x-6 gap-y-12", view === "grid" && "sm:grid-cols-2 xl:grid-cols-3", isMap && "sm:grid-cols-2")}
            >
              {results.map((p, i) => (
                <div key={p.id} style={{ "--k": Math.min(i, 8) } as React.CSSProperties}>
                  <PropertyCard
                    p={p}
                    layout={view === "list" ? "list" : "grid"}
                    priority={i < 2}
                    onHover={setHover}
                    highlighted={isMap && hover === p.id}
                    sizes={isMap ? "(min-width: 1024px) 22vw, 92vw" : view === "list" ? "(min-width: 640px) 40vw, 92vw" : undefined}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {isMap && (
          <div>
            <div className="relative h-[72vh] overflow-hidden max-lg:mx-4 max-lg:rounded-[var(--radius-card)] lg:sticky lg:top-20 lg:h-[calc(100dvh-6rem)] lg:rounded-l-[var(--radius-card)]">
              <MapView
                markers={markers}
                highlightedId={hover}
                onMarkerHover={setHover}
                onMoveEnd={(b, byUser) => byUser && setPendingBbox(b)}
                className="absolute inset-0"
                ariaLabel="Mapa de resultados"
              />
              <SearchHere visible={!!pendingBbox} onClick={() => (set({ bbox: pendingBbox }), setPendingBbox(null))} />
              <button type="button" onClick={() => changeView("grid")} className="absolute bottom-4 left-1/2 z-10 inline-flex h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white shadow-xl lg:hidden">
                <Icon name="grid" size={16} /> Ver lista
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="container-x">
        {/* Destacadas: al final, en formato chico */}
        {featured.length > 0 && !emptyOperacion && (
          <section aria-labelledby="dest-t" className="mt-24">
            <div className="flex items-end justify-between gap-4">
              <h2 id="dest-t" className="text-h3 font-light">
                Propiedades <span className="text-naranja-ink">destacadas</span>
              </h2>
            </div>
            <ul className="no-scrollbar -mx-4 mt-6 flex snap-x gap-4 overflow-x-auto px-4 pb-2" data-lenis-prevent>
              {featured.map((p) => (
                <li key={p.id} className="w-60 shrink-0 snap-start sm:w-64">
                  <MiniCard p={p} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* CTA final */}
        <div className="on-dark mt-20 rounded-[var(--radius-card)] bg-ink p-8 text-white sm:p-12">
          <p className="eyebrow text-naranja">Te ayudamos a encontrarla</p>
          <p className="mt-5 max-w-2xl text-h3 font-light">
            ¿No encontrás lo que buscás? <span className="text-naranja">Lo buscamos por vos,</span> incluso propiedades que todavía no se publicaron.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => openLead("buscar")} className="inline-flex h-12 items-center gap-2 rounded-full bg-naranja px-6 text-sm font-semibold text-ink transition-colors hover:bg-white">
              Encontrá tu propiedad <Icon name="arrow" size={16} />
            </button>
            <ButtonLink href={waLink("Hola Bellagamba! No encontré lo que busco en la web, ¿me ayudan?")} variant="outline-light" icon={<WhatsAppIcon size={18} />}>
              WhatsApp
            </ButtonLink>
          </div>
        </div>
      </div>

      {/* Drawer de filtros (mobile) */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-ink/50 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filtros"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 36 }}
              className="fixed inset-y-0 right-0 z-[61] flex w-full max-w-md flex-col bg-crema lg:hidden"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-ink/10 px-5">
                <p className="text-lg font-semibold">Filtros</p>
                <button type="button" onClick={() => setDrawer(false)} aria-label="Cerrar filtros" className="grid size-10 place-items-center rounded-full bg-white">
                  <Icon name="close" size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-6" data-lenis-prevent>
                <FiltersPanel f={f} set={set} facets={facets} locked={locked} />
              </div>
              <div className="flex shrink-0 gap-3 border-t border-ink/10 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <button type="button" onClick={clear} className="h-12 rounded-full border border-ink/15 px-5 text-sm font-semibold">
                  Limpiar
                </button>
                <button type="button" onClick={() => setDrawer(false)} className="h-12 flex-1 rounded-full bg-naranja text-sm font-semibold text-ink">
                  Ver resultados
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function priceLabel(f: Filters) {
  const a = f.precioMin ? formatPriceShort(f.precioMin, "USD") : null;
  const b = f.precioMax ? formatPriceShort(f.precioMax, "USD") : null;
  if (a && b) return `${a} – ${b.replace("USD ", "")}`;
  if (a) return `Desde ${a}`;
  return `Hasta ${b}`;
}

/** Pill con panel desplegable (filtros de la barra superior en desktop) */
function Popover({ label, value, active, align = "left", children }: { label: string; value?: string; active: number; align?: "left" | "right"; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={clsx(
          "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors",
          active ? "border-ink bg-ink text-white" : open ? "border-ink bg-white" : "border-ink/15 bg-white hover:border-ink"
        )}
      >
        {value ?? label}
        {active > 0 && !value && <span className="grid size-5 place-items-center rounded-full bg-naranja text-[11px] text-ink">{active}</span>}
        <Icon name="chevron-down" size={15} className={clsx("transition-transform duration-300", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className={clsx("absolute top-full z-30 mt-2 rounded-3xl bg-white p-5 shadow-[0_30px_70px_-25px_rgb(20_20_20/0.35)] ring-1 ring-ink/5", align === "right" ? "right-0" : "left-0")}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MiniCard({ p }: { p: Card }) {
  return (
    <Link href={p.href} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-arena">
        <Image src={p.foto_portada} alt={p.titulo} fill sizes="256px" className="object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-105" />
      </div>
      <p className="mt-3 line-clamp-1 text-[15px] font-medium group-hover:text-naranja-text">{p.titulo}</p>
      <p className="mt-0.5 text-[13px] text-gris-text">
        {p.zona} · <span className="font-semibold text-ink">{formatPrice(p.precio, p.moneda)}</span>
      </p>
    </Link>
  );
}

function SearchHere({ visible, onClick }: { visible: boolean; onClick: () => void }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          onClick={onClick}
          className="absolute left-1/2 top-4 z-10 inline-flex h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white shadow-xl"
        >
          <Icon name="search" size={16} /> Buscar en esta zona
        </motion.button>
      )}
    </AnimatePresence>
  );
}

function EmptyOperacion({ op }: { op: Operacion }) {
  return (
    <div className="rounded-[var(--radius-card)] bg-white px-6 py-16 text-center ring-1 ring-ink/5 sm:px-12 sm:py-24">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-naranja-50 text-naranja-text">
        <Icon name="key" size={26} />
      </span>
      <h2 className="mx-auto mt-8 max-w-xl text-h3 font-light">
        Hoy no tenemos propiedades publicadas {OPERACION_EN[op]}, <span className="text-naranja-text">pero las buscamos por vos.</span>
      </h2>
      <p className="mx-auto mt-4 max-w-md text-gris-text">Muchas oportunidades se cierran antes de publicarse. Contanos qué necesitás y te avisamos primero.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => openLead("buscar")} className="inline-flex h-12 items-center gap-2 rounded-full bg-naranja px-6 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white">
          Encontrá tu propiedad <Icon name="arrow" size={16} />
        </button>
        <ButtonLink href={waLink(`Hola Bellagamba! Estoy buscando una propiedad ${OPERACION_EN[op]}.`)} variant="whatsapp" icon={<WhatsAppIcon size={18} />}>
          Escribinos por WhatsApp
        </ButtonLink>
      </div>
      <Link href="/inmobiliaria/venta" className="mt-8 inline-block text-sm font-semibold text-gris-text hover:text-ink">
        Ver propiedades en venta →
      </Link>
    </div>
  );
}

function EmptyFilters({ onClear }: { onClear: () => void }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-dashed border-ink/15 px-6 py-16 text-center">
      <p className="text-h3 font-light">No encontramos propiedades con esos filtros.</p>
      <p className="mt-3 text-gris-text">Probá ampliar la búsqueda o dejá que la hagamos por vos.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={onClear} className="inline-flex h-12 items-center rounded-full bg-ink px-6 text-sm font-semibold text-white hover:bg-naranja hover:text-ink">
          Limpiar filtros
        </button>
        <button type="button" onClick={() => openLead("buscar")} className="inline-flex h-12 items-center rounded-full border border-ink/20 px-6 text-sm font-semibold hover:border-ink">
          Que me busquen una propiedad
        </button>
      </div>
    </div>
  );
}
