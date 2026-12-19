import type {
  EventCategory,
  HackClubEvent,
  UserArchiveData,
} from "@/types/events";

const STORAGE_KEY = "hackclub-events-archive-v1";

export function loadUserArchive(): UserArchiveData {
  const empty: UserArchiveData = {
    attendedIds: [],
    userPhotos: {},
    customEvents: [],
  };
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return { ...empty, ...parsed };
  } catch {
    return empty;
  }
}

export function saveUserArchive(data: UserArchiveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
  }
}

export interface EventFilterOptions {
  search: string;
  category: EventCategory | "all";
  year: string;
  sort: "newest" | "oldest";
  onlyAttended?: boolean;
  attendedIds?: string[];
}

export function filterAndSortEvents(
  events: HackClubEvent[],
  options: EventFilterOptions
): HackClubEvent[] {
  const q = options.search.trim().toLowerCase();

  const filtered = events.filter((ev) => {
    if (options.category !== "all" && ev.category !== options.category) {
      return false;
    }

    if (options.onlyAttended) {
      if (!options.attendedIds?.includes(ev.id)) return false;
    }

    if (options.year !== "all") {
      if (options.year === "2015-2019") {
        if (ev.year > 2019) return false;
      } else if (String(ev.year) !== options.year) {
        return false;
      }
    }

    if (q) {
      const haystack = [
        ev.title,
        ev.tagline,
        ev.location,
        ev.dateRange,
        String(ev.year),
        ev.summary,
        ...ev.highlights,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    const cmp = a.sortKey.localeCompare(b.sortKey);
    return options.sort === "newest" ? -cmp : cmp;
  });
}

export function getPassportRank(count: number): {
  title: string;
  note: string;
  color: string;
} {
  if (count === 0) {
    return {
      title: "Curious Explorer",
      note: "Click 'I was there!' on any event to start collecting passport stamps.",
      color: "#68778a",
    };
  }
  if (count <= 2) {
    return {
      title: "First-Time Shipper",
      note: "Welcome to the club! Your laptop definitely needs more stickers.",
      color: "#338eda",
    };
  }
  if (count <= 5) {
    return {
      title: "Weekend Regular",
      note: "You've survived at least one 3am debugging sprint on free pizza.",
      color: "#ff8c37",
    };
  }
  if (count <= 9) {
    return {
      title: "Certified Hack Clubber",
      note: "Orpheus & Heidi personally approve of your passport.",
      color: "#ec3750",
    };
  }
  return {
    title: "Hack Club Lore Legend",
    note: "You probably have a whole drawer of event lanyards & red bandanas.",
    color: "#a633d6",
  };
}

export async function compressUploadedImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not decode image"));
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
