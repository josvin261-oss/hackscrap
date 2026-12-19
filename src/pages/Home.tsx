import { useEffect, useMemo, useState } from "react";
import { CATEGORY_META, HACK_CLUB_EVENTS, YEAR_VIBES } from "@/data/hackClubEvents";
import { filterAndSortEvents, loadUserArchive, saveUserArchive } from "@/lib/eventsStore";
import type { EventCategory, HackClubEvent } from "@/types/events";

const categories: (EventCategory | "all")[] = [
  "all", "flagship", "global", "ysws", "athena", "upcoming"
];

export default function Home() {
  const [archive, setArchive] = useState(loadUserArchive);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<EventCategory | "all">("all");
  const [year, setYear] = useState("all");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [onlyAttended, setOnlyAttended] = useState(false);
  const [selected, setSelected] = useState<HackClubEvent | null>(null);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => saveUserArchive(archive), [archive]);

  const events = useMemo(
    () => [...HACK_CLUB_EVENTS, ...archive.customEvents],
    [archive.customEvents]
  );
  const visible = useMemo(
    () => filterAndSortEvents(events, {
      search, category, year, sort, onlyAttended, attendedIds: archive.attendedIds
    }),
    [events, search, category, year, sort, onlyAttended, archive.attendedIds]
  );
  const years = [...new Set(events.map(event => event.year))]
    .sort((a, b) => b - a);

  function toggleAttended(id: string) {
    setArchive(current => ({
      ...current,
      attendedIds: current.attendedIds.includes(id)
        ? current.attendedIds.filter(value => value !== id)
        : [...current.attendedIds, id]
    }));
  }

  function addEvent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    const currentYear = new Date().getFullYear();
    const created: HackClubEvent = {
      id: `mine-${Date.now()}`,
      title: cleanTitle,
      tagline: "Added to my archive",
      year: currentYear,
      dateRange: String(currentYear),
      sortKey: `${currentYear}-12`,
      location: location.trim() || "Somewhere",
      category: "upcoming",
      accentColor: "#ec3750",
      bgTint: "#fff0f2",
      motif: "spark",
      officialUrl: "",
      summary: "A new event in my archive.",
      highlights: [],
      isUserSubmitted: true
    };
    setArchive(current => ({
      ...current,
      customEvents: [created, ...current.customEvents]
    }));
    setTitle("");
    setLocation("");
    setAdding(false);
  }

  return (
    <div className="min-h-screen bg-[#fbfaf8] text-slate-800">
      <header className="border-b border-rose-100 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <a href="/" className="text-3xl font-black tracking-tight text-[#ec3750]">
              hack<span className="text-slate-900">scrap</span>
            </a>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-rose-50 px-4 py-2 text-sm font-bold text-rose-600">
                {archive.attendedIds.length} passport stamps
              </span>
              <button onClick={() => setAdding(true)}
                className="rounded-xl bg-[#ec3750] px-4 py-2 font-bold text-white hover:bg-rose-700">
                Add event
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <section className="py-12 sm:py-16">
          <p className="mb-3 font-bold uppercase tracking-[.25em] text-[#ec3750]">
            Hack Club event archive
          </p>
          <h1 className="max-w-3xl text-5xl font-black leading-tight sm:text-7xl">
            Good things happen when we build together.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            Explore hackathons, adventures, and gatherings from around the world.
            Save the ones you attended and build your own passport.
          </p>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
            <input aria-label="Search events" value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search events, places, or moments"
              className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-rose-400" />
            <select aria-label="Year" value={year}
              onChange={event => setYear(event.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3">
              <option value="all">All years</option>
              {years.map(value => <option key={value} value={value}>{value}</option>)}
            </select>
            <select aria-label="Sort" value={sort}
              onChange={event => setSort(event.target.value as "newest" | "oldest")}
              className="rounded-xl border border-slate-200 px-4 py-3">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map(value => (
              <button key={value} onClick={() => setCategory(value)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition ${category === value
                  ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                {value === "all" ? "All events" : CATEGORY_META[value].shortLabel}
              </button>
            ))}
          </div>
          <label className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={onlyAttended}
              onChange={event => setOnlyAttended(event.target.checked)} />
            Only events I attended
          </label>
        </section>

        <div className="mt-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-black">The events</h2>
            <p className="mt-1 text-slate-500">{visible.length} stories to explore</p>
          </div>
          <p className="hidden text-sm text-slate-500 sm:block">
            {YEAR_VIBES[years[0]] || "Make something great"}
          </p>
        </div>

        {visible.length === 0 ? (
          <p className="mt-8 rounded-2xl bg-white p-10 text-center text-slate-500">
            No events found. Try a different search or filter.
          </p>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map(event => (
              <article key={event.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <button className="block w-full text-left" onClick={() => setSelected(event)}>
                  {event.coverImage ? (
                    <img src={event.coverImage} alt="" loading="lazy"
                      className="h-48 w-full object-cover" />
                  ) : (
                    <div className="flex h-48 items-center justify-center text-5xl font-black"
                      style={{ background: event.bgTint, color: event.accentColor }}>
                      {event.title.slice(0, 1)}
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-sm font-bold">
                      <span style={{ color: event.accentColor }}>
                        {CATEGORY_META[event.category].shortLabel}
                      </span>
                      <span className="text-slate-400">{event.year}</span>
                    </div>
                    <h3 className="mt-3 text-2xl font-black">{event.title}</h3>
                    <p className="mt-2 line-clamp-2 text-slate-600">{event.tagline}</p>
                    <p className="mt-4 text-sm font-semibold text-slate-500">
                      {event.dateRange} · {event.location}
                    </p>
                  </div>
                </button>
                <div className="border-t border-slate-100 px-5 py-3">
                  <button onClick={() => toggleAttended(event.id)}
                    className="text-sm font-bold text-[#ec3750]">
                    {archive.attendedIds.includes(event.id) ? "✓ I was there" : "+ I was there"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {selected && (
        <div role="dialog" aria-modal="true" aria-label={selected.title}
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/65 p-4"
          onClick={() => setSelected(null)}>
          <div className="mx-auto my-8 max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={event => event.stopPropagation()}>
            {selected.coverImage && (
              <img src={selected.coverImage} alt="" className="h-64 w-full object-cover" />
            )}
            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold" style={{ color: selected.accentColor }}>
                    {CATEGORY_META[selected.category].label}
                  </p>
                  <h2 className="mt-2 text-4xl font-black">{selected.title}</h2>
                </div>
                <button aria-label="Close" onClick={() => setSelected(null)}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xl">×</button>
              </div>
              <p className="mt-2 font-semibold text-slate-500">
                {selected.dateRange} · {selected.location}
              </p>
              <p className="mt-6 leading-relaxed text-slate-700">{selected.summary}</p>
              {selected.highlights.length > 0 && (
                <ul className="mt-5 list-disc space-y-2 pl-5 text-slate-700">
                  {selected.highlights.map(item => <li key={item}>{item}</li>)}
                </ul>
              )}
              {selected.photos && selected.photos.length > 0 && (
                <div className="mt-7 grid grid-cols-2 gap-3">
                  {selected.photos.map(photo => (
                    <figure key={photo.id}>
                      <img src={photo.src} alt={photo.caption}
                        className="h-36 w-full rounded-xl object-cover" />
                      <figcaption className="mt-1 text-xs text-slate-500">
                        {photo.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
              <div className="mt-7 flex flex-wrap gap-3">
                <button onClick={() => toggleAttended(selected.id)}
                  className="rounded-xl bg-[#ec3750] px-4 py-2 font-bold text-white">
                  {archive.attendedIds.includes(selected.id) ? "Remove stamp" : "I was there"}
                </button>
                {selected.officialUrl && (
                  <a href={selected.officialUrl} target="_blank" rel="noreferrer"
                    className="rounded-xl border border-slate-200 px-4 py-2 font-bold">
                    Official site ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {adding && (
        <div role="dialog" aria-modal="true" aria-label="Add event"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4">
          <form onSubmit={addEvent}
            className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
            <h2 className="text-3xl font-black">Add an event</h2>
            <p className="mt-2 text-slate-500">Keep a moment in your archive.</p>
            <label className="mt-6 block text-sm font-bold">
              Event name
              <input required value={title} onChange={event => setTitle(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
            </label>
            <label className="mt-4 block text-sm font-bold">
              Location
              <input value={location} onChange={event => setLocation(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
            </label>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setAdding(false)}
                className="rounded-xl px-4 py-2 font-bold">Cancel</button>
              <button type="submit"
                className="rounded-xl bg-[#ec3750] px-4 py-2 font-bold text-white">
                Save event
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
