import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight, Clock3, MapPin, Search, Star } from 'lucide-react';
import { getListVendorsQueryKey, useListVendors } from '@workspace/api-client-react';
import type { Vendor } from '@workspace/api-client-react';
import { imageFallback } from '@/lib/placeit';

const categories = [
  { label: 'All spots', value: '' },
  { label: 'Kota', value: 'Kota' },
  { label: 'Shisanyama', value: 'Shisanyama' },
  { label: 'Home cooked', value: 'Home cooking' },
  { label: 'Bakery', value: 'Bakery' },
];

export default function Home() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [openNow, setOpenNow] = useState(false);
  const params = useMemo(() => ({ search: search || undefined, category: category || undefined, openNow: openNow || undefined }), [search, category, openNow]);
  const vendors = useListVendors(params, { query: { queryKey: getListVendorsQueryKey(params) } });
  const list = Array.isArray(vendors.data) ? vendors.data : [];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <section aria-labelledby="home-heading" className="relative isolate grid overflow-hidden rounded-[2rem] bg-[#f0f3ed] lg:min-h-[390px] lg:grid-cols-[1.05fr_.95fr]">
        <div className="relative z-10 flex flex-col items-start justify-center px-6 py-9 sm:px-10 sm:py-12 lg:px-12 lg:py-14">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-foreground shadow-sm">
            <MapPin size={14} className="text-primary" />
            Good food, close to home
          </span>
          <h1 id="home-heading" className="mt-5 max-w-xl text-4xl font-extrabold leading-[1.06] tracking-[-.055em] text-foreground sm:text-5xl lg:text-[3.5rem]">
            Your neighbourhood, <span className="text-primary">served fresh.</span>
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            Discover local kitchens, find something you love, and order ahead for easy collection.
          </p>
          <label className="relative mt-7 block w-full max-w-xl">
            <Search size={19} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search restaurants or dishes"
              aria-label="Search restaurants or dishes"
              data-testid="input-search-vendors"
              className="h-14 w-full rounded-2xl border border-white bg-white pl-12 pr-4 text-sm text-foreground shadow-[0_8px_24px_rgba(0,0,0,.07)] outline-none transition placeholder:text-muted-foreground focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
            />
          </label>
        </div>
        <div className="relative min-h-[220px] overflow-hidden sm:min-h-[300px] lg:min-h-full">
          <img src="/images/grill-hero.png" alt="Fresh food cooking on a neighbourhood grill" className="absolute inset-0 h-full w-full object-cover object-[center_58%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#f0f3ed]/10 lg:via-transparent lg:to-transparent" />
          <div className="absolute bottom-5 left-5 rounded-xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur-sm sm:bottom-7 sm:left-7">
            <p className="text-xs font-semibold text-muted-foreground">Made nearby. Ready for pickup.</p>
            <p className="mt-0.5 text-sm font-bold text-foreground">A little taste of local.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="vendors-heading" className="pt-10 sm:pt-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.14em] text-primary">Discover local favourites</p>
            <h2 id="vendors-heading" className="mt-2 text-2xl font-extrabold tracking-[-.04em] sm:text-3xl">Find your next favourite</h2>
          </div>
          {!vendors.isLoading && !vendors.isError && list.length > 0 && (
            <p className="text-sm text-muted-foreground">{list.length} {list.length === 1 ? 'spot' : 'spots'} to explore</p>
          )}
        </div>

        <div className="mt-6 flex gap-2 overflow-x-auto pb-2" aria-label="Filter by food category">
          {categories.map((item) => (
            <button
              key={item.value || item.label}
              type="button"
              onClick={() => setCategory(item.value)}
              aria-pressed={category === item.value}
              data-testid={`button-category-${item.label.toLowerCase().replaceAll(' ', '-')}`}
              className={`whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-semibold transition ${category === item.value ? 'border-foreground bg-foreground text-background' : 'border-border bg-card text-foreground hover:border-foreground/40'}`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOpenNow(!openNow)}
            aria-pressed={openNow}
            data-testid="button-open-now"
            className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${openNow ? 'border-primary bg-accent text-accent-foreground' : 'border-border bg-card text-foreground hover:border-foreground/40'}`}
          >
            <span className={`size-2 rounded-full ${openNow ? 'bg-primary' : 'bg-muted-foreground/50'}`} />
            Open now
          </button>
        </div>

        {vendors.isLoading ? <VendorSkeleton /> : vendors.isError ? <QueryError onRetry={() => vendors.refetch()} /> : list.length === 0 ? <EmptySearch clear={() => { setSearch(''); setCategory(''); setOpenNow(false); }} /> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((vendor) => <VendorCard key={vendor.id} vendor={vendor} />)}
          </div>
        )}
      </section>
    </div>
  );
}

function VendorCard({ vendor }: { vendor: Vendor }) {
  return (
    <Link href={`/store/${vendor.id}`} data-testid={`link-vendor-${vendor.id}`} className="group overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-48 overflow-hidden bg-muted">
        <img
          src={vendor.heroImageUrl || imageFallback(vendor.name)}
          alt=""
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        {vendor.isFeatured && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-foreground shadow-sm">Local favourite</span>}
        <span className={`absolute right-3 top-3 rounded-full px-3 py-1.5 text-[11px] font-bold shadow-sm ${vendor.isOpen ? 'bg-white text-foreground' : 'bg-foreground/90 text-white'}`}>
          {vendor.isOpen ? 'Open' : 'Closed'}
        </span>
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold tracking-[-.02em]">{vendor.name}</h3>
            <p className="mt-1 truncate text-sm text-muted-foreground">{vendor.category} <span aria-hidden="true">·</span> {vendor.neighborhood}</p>
          </div>
          <span className="flex shrink-0 items-center gap-1 rounded-lg bg-accent px-2 py-1 text-xs font-bold text-accent-foreground">
            <Star size={13} fill="currentColor" />
            {vendor.rating.toFixed(1)}
          </span>
        </div>
        <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">{vendor.description}</p>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3.5 text-xs">
          <span className="flex items-center gap-1.5 text-muted-foreground"><Clock3 size={14} /> {vendor.pickupEtaMinutes} min prep</span>
          <span className="inline-flex items-center gap-1 font-bold text-primary">View menu <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" /></span>
        </div>
      </div>
    </Link>
  );
}

function VendorSkeleton() {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading nearby spots">{[1, 2, 3].map((item) => <div key={item} className="h-[370px] animate-pulse rounded-2xl bg-muted" />)}</div>;
}

function QueryError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-destructive/20 bg-card px-6 py-12 text-center">
      <p className="text-xl font-bold">We couldn&apos;t load nearby spots.</p>
      <p className="mt-2 text-sm text-muted-foreground">Please check your connection and try again.</p>
      <button onClick={onRetry} data-testid="button-retry-vendors" className="mt-5 rounded-full bg-foreground px-5 py-2.5 text-sm font-bold text-background transition hover:bg-primary">Try again</button>
    </div>
  );
}

function EmptySearch({ clear }: { clear: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
      <div className="mx-auto grid size-12 place-items-center rounded-full bg-muted"><Search size={21} className="text-muted-foreground" /></div>
      <h3 className="mt-4 text-xl font-bold">No spots found</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Try a different search or category to discover more nearby favourites.</p>
      <button onClick={clear} data-testid="button-clear-search" className="mt-5 rounded-full border border-border px-5 py-2.5 text-sm font-semibold transition hover:bg-muted">Clear filters</button>
    </div>
  );
}
