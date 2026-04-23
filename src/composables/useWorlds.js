import { ref } from 'vue';
import worldsData from '../data/worlds.json';

const storageKey = "uwufufake.customWorlds";
const wikiImageCache = new Map();

export function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42) || "world";
}

export function makeImage(seed) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(seed)}&size=900&background=random&font-size=0.33`;
}

export function wikiRef(title, lang = "en") {
  return { title, lang };
}

export async function resolveWikiImage(refObj, fallbackSeed) {
  if (!refObj) {
    return makeImage(fallbackSeed);
  }

  if (typeof refObj === "string" && /^https?:\/\//i.test(refObj)) {
    return refObj;
  }

  if (typeof refObj === "string" && /^\/[a-zA-Z0-9_\-\/]/.test(refObj)) {
    return refObj;
  }

  const cacheKey = JSON.stringify(refObj);
  if (wikiImageCache.has(cacheKey)) {
    return wikiImageCache.get(cacheKey);
  }

  const title = typeof refObj === "object" ? refObj.title : String(refObj);
  const lang = typeof refObj === "object" && refObj.lang ? refObj.lang : "en";
  const endpoint = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;

  try {
    const response = await fetch(endpoint, { headers: { accept: "application/json" } });
    if (!response.ok) {
      throw new Error("Image lookup failed");
    }

    const data = await response.json();
    const image = data?.thumbnail?.source || data?.originalimage?.source;
    const resolved = image || makeImage(fallbackSeed || title);
    wikiImageCache.set(cacheKey, resolved);
    return resolved;
  } catch (error) {
    const fallback = makeImage(fallbackSeed || title);
    wikiImageCache.set(cacheKey, fallback);
    return fallback;
  }
}

export function useWorlds() {
  const worlds = ref([]);

  function normalizeEntry(input, fallbackDetail) {
    if (!input) return null;

    if (typeof input === "string") {
      const name = input.trim();
      if (!name) return null;
      return {
        name,
        detail: fallbackDetail,
        imageRef: null,
        image: makeImage(name),
      };
    }

    const name = String(input.name || "").trim();
    if (!name) return null;

    const detail = String(input.detail || fallbackDetail).trim() || fallbackDetail;
    const image = String(input.image || "").trim() || makeImage(name);
    return {
      name,
      detail,
      image,
      imageRef: input.imageRef || null,
    };
  }

  function normalizeWorld(world) {
    const entries = (Array.isArray(world.entries) ? world.entries : [])
      .map((entry) => normalizeEntry(entry, world.prompt))
      .filter(Boolean);

    return {
      id: String(world.id || `world-${Date.now()}`),
      title: String(world.title || "World").trim() || "World",
      prompt: String(world.prompt || "Scegli il vincitore.").trim() || "Scegli il vincitore.",
      theme: String(world.theme || "Custom").trim() || "Custom",
      entries,
    };
  }

  function decodeFeaturedWorlds() {
    return worldsData.map(w => {
      // Decode shorthand format ["Name", "Detail", "Wiki", "Lang"]
      const entries = w.entries.map(e => ({
        name: e[0],
        detail: e[1],
        imageRef: wikiRef(e[2], e[3])
      }));
      return normalizeWorld({ ...w, entries });
    });
  }

  const featuredWorlds = decodeFeaturedWorlds();

  function loadCustomWorlds() {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((world) => normalizeWorld(world)).filter((w) => w.entries.length >= 4);
    } catch (error) {
      return [];
    }
  }

  function saveCustomWorlds(customWorlds) {
    window.localStorage.setItem(storageKey, JSON.stringify(customWorlds));
  }

  async function hydrateWorldImages(worldList) {
    await Promise.all(
      worldList.flatMap((world) =>
        world.entries.map(async (entry) => {
          if (entry.imageRef) {
            entry.image = await resolveWikiImage(entry.imageRef, `${world.id}-${entry.name}`);
          }
        }),
      ),
    );
  }

  async function initWorlds() {
    const customWorlds = loadCustomWorlds();
    worlds.value = [...featuredWorlds, ...customWorlds].map((world) => normalizeWorld(world));
    await hydrateWorldImages(worlds.value.filter((world) => featuredWorlds.some((item) => item.id === world.id)));
  }

  function uniqueEntries(lines, prompt) {
    const seen = new Set();
    const entries = [];

    lines.forEach((line) => {
      const raw = line.trim();
      if (!raw) return;

      const pieces = raw.split("|").map((part) => part.trim());
      const name = pieces[0] || "";
      if (!name) return;

      const key = name.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);

      const detail = pieces[1] || prompt;
      // support relative local images like /immagini/file.jpg
      const imageRefOrUrl = pieces[2] ? pieces[2] : null; 
      entries.push({ 
        name, 
        detail, 
        imageRef: imageRefOrUrl,
        image: imageRefOrUrl ? null : makeImage(`${name}-${detail}`) 
      });
    });

    return entries;
  }

  function createCustomWorld(data) {
    const entries = uniqueEntries(data.entries, data.prompt);
    if (entries.length < 4) {
      throw new Error("Servono almeno 4 sfidanti unici.");
    }

    return {
      id: `custom-${Date.now()}-${slugify(data.title)}`,
      title: data.title,
      prompt: data.prompt,
      theme: "Custom",
      entries,
    };
  }

  function addCustomWorld(world) {
    const customWorlds = loadCustomWorlds();
    customWorlds.unshift(world);
    saveCustomWorlds(customWorlds);
    worlds.value = [...featuredWorlds, ...customWorlds].map((world) => normalizeWorld(world));
    hydrateWorldImages([worlds.value[0]]); // hydrate just the new one if there are imageRefs
  }

  function scoreForEntry(entry, worldId) {
    let total = 0;
    const token = `${worldId}:${entry.name}`;
    for (let index = 0; index < token.length; index += 1) {
      total = (total * 31 + token.charCodeAt(index)) % 9973;
    }
    return 40 + (total % 61);
  }

  return {
    worlds,
    initWorlds,
    createCustomWorld,
    addCustomWorld,
    scoreForEntry,
  };
}
