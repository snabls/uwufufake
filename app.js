(function () {
  const storageKey = "uwufufake.customWorlds";
  const wikiImageCache = new Map();

  function slugify(value) {
    return value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 42) || "world";
  }

  function makeImage(seed) {
    return `https://picsum.photos/seed/uwufufake-${encodeURIComponent(slugify(seed))}/900/900`;
  }

  function wikiRef(title, lang = "en") {
    return { title, lang };
  }

  async function resolveWikiImage(ref, fallbackSeed) {
    if (!ref) {
      return makeImage(fallbackSeed);
    }

    if (typeof ref === "string" && /^https?:\/\//i.test(ref)) {
      return ref;
    }

    const cacheKey = JSON.stringify(ref);
    if (wikiImageCache.has(cacheKey)) {
      return wikiImageCache.get(cacheKey);
    }

    const title = typeof ref === "object" ? ref.title : String(ref);
    const lang = typeof ref === "object" && ref.lang ? ref.lang : "en";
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

  function pick(name, detail, imageRef) {
    return {
      name,
      detail,
      imageRef,
      image: makeImage(`${name}-${detail}`),
    };
  }

  const featuredWorlds = [
    {
      id: "cartoni-animati",
      title: "Cartoni Animati",
      prompt: "Quale personaggio dei cartoni scegli?",
      theme: "Cartoon",
      entries: [
        pick("SpongeBob SquarePants", "Nickelodeon", wikiRef("SpongeBob_SquarePants", "en")),
        pick("Bugs Bunny", "Looney Tunes", wikiRef("Bugs_Bunny", "en")),
        pick("Tom", "Tom & Jerry", wikiRef("Tom_and_Jerry", "en")),
        pick("Scooby-Doo", "Misteri e snack", wikiRef("Scooby-Doo", "en")),
        pick("Gumball", "Elmore", wikiRef("The_Amazing_World_of_Gumball", "en")),
        pick("Ben 10", "Omnitrix", wikiRef("Ben_10", "en")),
        pick("Doraemon", "Gadget dal futuro", wikiRef("Doraemon", "en")),
        pick("Mickey Mouse", "Icona Disney", wikiRef("Mickey_Mouse", "en")),
      ],
    },
    {
      id: "film-disney",
      title: "Film Disney",
      prompt: "Quale film Disney porti in finale?",
      theme: "Cinema",
      entries: [
        pick("Il Re Leone", "Classico anni 90", wikiRef("The_Lion_King", "en")),
        pick("Aladdin", "Avventura e magia", wikiRef("Aladdin_(1992_Disney_film)", "en")),
        pick("Mulan", "Coraggio e onore", wikiRef("Mulan_(1998_film)", "en")),
        pick("Frozen", "Neve e canzoni", wikiRef("Frozen_(2013_film)", "en")),
        pick("Encanto", "Famiglia Madrigal", wikiRef("Encanto", "en")),
        pick("Moana", "Oceano e destino", wikiRef("Moana_(2016_film)", "en")),
        pick("Hercules", "Mitologia pop", wikiRef("Hercules_(1997_film)", "en")),
        pick("Tarzan", "Giungla e cuore", wikiRef("Tarzan_(1999_film)", "en")),
      ],
    },
    {
      id: "tiktoker-italiane",
      title: "Tiktoker Italiane",
      prompt: "Chi domina il feed?",
      theme: "Creator",
      entries: [
        pick("Elisa Maino", "Lifestyle", wikiRef("Elisa_Maino", "it")),
        pick("Virginia Montemaggi", "Fashion", wikiRef("Virginia_Montemaggi", "it")),
        pick("Cecilia Cantarano", "Comedy", wikiRef("Cecilia_Cantarano", "it")),
        pick("Giulia Sara Salemi", "Dance", wikiRef("Giulia_Sara_Salemi", "it")),
        pick("Valeria Vedovatti", "Creator e podcast", wikiRef("Valeria_Vedovatti", "it")),
        pick("Rosalba", "Trend e vlog", wikiRef("Rosalba", "it")),
        pick("Nabiha", "Beauty", wikiRef("Nabiha", "it")),
        pick("Chiara Ferragni", "Moda e social", wikiRef("Chiara_Ferragni", "it")),
      ],
    },
    {
      id: "attrici-famose",
      title: "Attrici Famose",
      prompt: "Chi merita l'oscar del torneo?",
      theme: "Cinema",
      entries: [
        pick("Meryl Streep", "Dramma", wikiRef("Meryl_Streep", "en")),
        pick("Scarlett Johansson", "Blockbuster", wikiRef("Scarlett_Johansson", "en")),
        pick("Emma Stone", "Versatilita", wikiRef("Emma_Stone", "en")),
        pick("Zendaya", "Nuova generazione", wikiRef("Zendaya", "en")),
        pick("Margot Robbie", "Energia", wikiRef("Margot_Robbie", "en")),
        pick("Ana de Armas", "Thriller", wikiRef("Ana_de_Armas", "en")),
        pick("Saoirse Ronan", "Indie", wikiRef("Saoirse_Ronan", "en")),
        pick("Penelope Cruz", "Internazionale", wikiRef("Penelope_Cruz", "en")),
      ],
    },
    {
      id: "calciatori-famosi",
      title: "Calciatori Famosi",
      prompt: "Chi alza la coppa?",
      theme: "Sport",
      entries: [
        pick("Lionel Messi", "Fantasia", wikiRef("Lionel_Messi", "en")),
        pick("Cristiano Ronaldo", "Gol e record", wikiRef("Cristiano_Ronaldo", "en")),
        pick("Kylian Mbappe", "Velocita", wikiRef("Kylian_Mbappé", "en")),
        pick("Erling Haaland", "Potenza", wikiRef("Erling_Haaland", "en")),
        pick("Kevin De Bruyne", "Assist", wikiRef("Kevin_De_Bruyne", "en")),
        pick("Jude Bellingham", "Completezza", wikiRef("Jude_Bellingham", "en")),
        pick("Luka Modric", "Regia", wikiRef("Luka_Modrić", "en")),
        pick("Neymar", "Tecnica", wikiRef("Neymar", "en")),
      ],
    },
    {
      id: "anime-rivals",
      title: "Anime Rivals",
      prompt: "Chi vince il bracket anime?",
      theme: "Shonen",
      entries: [
        pick("Naruto", "Konoha", wikiRef("Naruto_Uzumaki", "en")),
        pick("Luffy", "One Piece", wikiRef("Monkey_D._Luffy", "en")),
        pick("Ichigo", "Bleach", wikiRef("Ichigo_Kurosaki", "en")),
        pick("Gojo", "Jujutsu Kaisen", wikiRef("Satoru_Gojo", "en")),
        pick("Saitama", "One Punch Man", wikiRef("Saitama_(One-Punch_Man)", "en")),
        pick("Goku", "Dragon Ball", wikiRef("Goku", "en")),
        pick("Levi", "Attack on Titan", wikiRef("Levi_Ackerman", "en")),
        pick("Tanjiro", "Demon Slayer", wikiRef("Tanjiro_Kamado", "en")),
      ],
    },
  ];

  const elements = {
    worldCount: document.getElementById("worldCount"),
    worldList: document.getElementById("worldList"),
    hallOfFame: document.getElementById("hallOfFame"),
    arenaEmpty: document.getElementById("arenaEmpty"),
    arenaMatch: document.getElementById("arenaMatch"),
    championPanel: document.getElementById("championPanel"),
    battleProgress: document.getElementById("battleProgress"),
    matchWorldName: document.getElementById("matchWorldName"),
    roundLabel: document.getElementById("roundLabel"),
    choiceLeft: document.getElementById("choiceLeft"),
    choiceRight: document.getElementById("choiceRight"),
    choiceLeftImage: document.getElementById("choiceLeftImage"),
    choiceRightImage: document.getElementById("choiceRightImage"),
    choiceLeftName: document.getElementById("choiceLeftName"),
    choiceRightName: document.getElementById("choiceRightName"),
    choiceLeftDetail: document.getElementById("choiceLeftDetail"),
    choiceRightDetail: document.getElementById("choiceRightDetail"),
    battleHint: document.getElementById("battleHint"),
    skipBattle: document.getElementById("skipBattle"),
    championImage: document.getElementById("championImage"),
    championName: document.getElementById("championName"),
    championDetail: document.getElementById("championDetail"),
    playAgain: document.getElementById("playAgain"),
    startRandom: document.getElementById("startRandom"),
    jumpCreator: document.getElementById("jumpCreator"),
    creatorForm: document.getElementById("creatorForm"),
    creatorMessage: document.getElementById("creatorMessage"),
    exitArena: document.getElementById("exitArena"),
  };

  const state = {
    worlds: [],
    activeMatch: null,
  };

  function shuffle(values) {
    const copy = values.slice();
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
    }
    return copy;
  }

  function scoreForEntry(entry, worldId) {
    let total = 0;
    const token = `${worldId}:${entry.name}`;
    for (let index = 0; index < token.length; index += 1) {
      total = (total * 31 + token.charCodeAt(index)) % 9973;
    }
    return 40 + (total % 61);
  }

  function normalizeEntry(input, fallbackDetail) {
    if (!input) {
      return null;
    }

    if (typeof input === "string") {
      const name = input.trim();
      if (!name) {
        return null;
      }
      return {
        name,
        detail: fallbackDetail,
        imageRef: null,
        image: makeImage(name),
      };
    }

    const name = String(input.name || "").trim();
    if (!name) {
      return null;
    }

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

  function loadCustomWorlds() {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) {
        return [];
      }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.map((world) => normalizeWorld(world)).filter((world) => world.entries.length >= 4);
    } catch (error) {
      return [];
    }
  }

  function saveCustomWorlds(worlds) {
    window.localStorage.setItem(storageKey, JSON.stringify(worlds));
  }

  function setArenaLive(enabled) {
    document.body.classList.toggle("arena-live", enabled);
    elements.exitArena.classList.toggle("hidden", !enabled);
  }

  async function hydrateWorldImages(worlds) {
    await Promise.all(
      worlds.flatMap((world) =>
        world.entries.map(async (entry) => {
          if (entry.imageRef) {
            entry.image = await resolveWikiImage(entry.imageRef, `${world.id}-${entry.name}`);
          }
        }),
      ),
    );
  }

  function makeWorldCard(world) {
    const card = document.createElement("article");
    card.className = "world-card";

    const header = document.createElement("header");
    const headerLeft = document.createElement("div");
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = world.theme;
    const title = document.createElement("h4");
    title.textContent = world.title;
    headerLeft.append(eyebrow, title);

    const entryCount = document.createElement("span");
    entryCount.className = "pill";
    entryCount.textContent = `${world.entries.length} entries`;
    header.append(headerLeft, entryCount);

    const prompt = document.createElement("p");
    prompt.className = "card-subtext";
    prompt.textContent = world.prompt;

    const thumbs = document.createElement("div");
    thumbs.className = "world-thumbs";
    world.entries.slice(0, 4).forEach((entry) => {
      const thumb = document.createElement("div");
      thumb.className = "world-thumb";
      const image = document.createElement("img");
      image.src = entry.image;
      image.alt = entry.name;
      image.loading = "lazy";
      const label = document.createElement("span");
      label.textContent = entry.name;
      thumb.append(image, label);
      thumbs.appendChild(thumb);
    });

    const entryNames = document.createElement("div");
    entryNames.className = "world-entry-names";
    world.entries.slice(0, 6).forEach((entry) => {
      const nameChip = document.createElement("span");
      nameChip.className = "pill";
      nameChip.textContent = entry.name;
      entryNames.appendChild(nameChip);
    });

    const metadata = document.createElement("div");
    metadata.className = "card-meta";
    const mode = document.createElement("span");
    mode.className = "pill";
    mode.textContent = "Single elimination";
    const imageTag = document.createElement("span");
    imageTag.className = "pill";
    imageTag.textContent = "Con foto";
    metadata.append(mode, imageTag);

    const button = document.createElement("button");
    button.className = "button primary";
    button.type = "button";
    button.textContent = "Gioca questo tema";
    button.addEventListener("click", () => startMatch(world));

    card.append(header, prompt, thumbs, entryNames, metadata, button);
    return card;
  }

  function makeHallOfFameItem(world) {
    const scores = world.entries
      .map((entry) => ({ entry, score: scoreForEntry(entry, world.id) }))
      .sort((left, right) => right.score - left.score);

    const topThree = scores.slice(0, 3);
    const item = document.createElement("article");
    item.className = "ranking-item";

    const header = document.createElement("header");
    const left = document.createElement("div");
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = world.theme;
    const title = document.createElement("h4");
    title.textContent = world.title;
    left.append(eyebrow, title);

    const score = document.createElement("span");
    score.className = "ranking-score";
    score.innerHTML = `<strong>${topThree[0].score}</strong> score`;
    header.append(left, score);

    const text = document.createElement("p");
    text.className = "ranking-subtext";
    text.textContent = world.prompt;

    const badges = document.createElement("div");
    badges.className = "ranking-meta";
    topThree.forEach((value, index) => {
      const chip = document.createElement("span");
      chip.className = "pill";
      chip.textContent = `${index + 1}. ${value.entry.name}`;
      badges.appendChild(chip);
    });

    const button = document.createElement("button");
    button.className = "button secondary";
    button.type = "button";
    button.textContent = "Apri tema";
    button.addEventListener("click", () => startMatch(world));

    item.append(header, text, badges, button);
    return item;
  }

  function renderWorlds() {
    elements.worldList.innerHTML = "";
    elements.hallOfFame.innerHTML = "";

    state.worlds.forEach((world) => {
      elements.worldList.appendChild(makeWorldCard(world));
      elements.hallOfFame.appendChild(makeHallOfFameItem(world));
    });

    elements.worldCount.textContent = String(state.worlds.length);
  }

  function resetArena() {
    elements.arenaEmpty.classList.remove("hidden");
    elements.arenaMatch.classList.add("hidden");
    elements.championPanel.classList.add("hidden");
    elements.battleProgress.textContent = "Nessuna partita caricata";
    setArenaLive(false);
  }

  function updateProgress(text) {
    elements.battleProgress.textContent = text;
  }

  function startMatch(world) {
    state.activeMatch = {
      world,
      round: 1,
      roundQueue: shuffle(world.entries.map((entry) => ({ ...entry }))),
      nextRoundQueue: [],
      currentBattle: null,
      battleIndex: 0,
      totalBattles: 0,
    };

    state.activeMatch.totalBattles = Math.ceil(state.activeMatch.roundQueue.length / 2);
    elements.creatorMessage.textContent = `In gioco: ${world.title}.`;
    setArenaLive(true);
    showBattle();
  }

  function mountBattle(left, right, match) {
    elements.matchWorldName.textContent = `${match.world.title} | ${match.world.prompt}`;
    elements.roundLabel.textContent = `Round ${match.round} · Duel ${match.battleIndex}/${match.totalBattles}`;

    elements.choiceLeftImage.src = left.image;
    elements.choiceRightImage.src = right.image;
    elements.choiceLeftName.textContent = left.name;
    elements.choiceRightName.textContent = right.name;
    elements.choiceLeftDetail.textContent = left.detail;
    elements.choiceRightDetail.textContent = right.detail;
    elements.battleHint.textContent = "Scegli chi passa al turno successivo.";
    updateProgress(`Round ${match.round}`);
  }

  function showBattle() {
    const match = state.activeMatch;
    if (!match) {
      resetArena();
      return;
    }

    elements.arenaEmpty.classList.add("hidden");
    elements.championPanel.classList.add("hidden");
    elements.arenaMatch.classList.remove("hidden");

    if (match.roundQueue.length === 1 && match.nextRoundQueue.length === 0) {
      showChampion(match.roundQueue[0]);
      return;
    }

    if (match.roundQueue.length === 0) {
      if (match.nextRoundQueue.length === 1) {
        showChampion(match.nextRoundQueue[0]);
        return;
      }

      match.round += 1;
      match.roundQueue = shuffle(match.nextRoundQueue);
      match.nextRoundQueue = [];
      match.currentBattle = null;
      match.battleIndex = 0;
      match.totalBattles = Math.ceil(match.roundQueue.length / 2);
      showBattle();
      return;
    }

    const left = match.roundQueue.shift();
    const right = match.roundQueue.shift() || null;

    if (!right) {
      match.nextRoundQueue.push(left);
      updateProgress(`Round ${match.round}: bye`);
      showBattle();
      return;
    }

    match.currentBattle = { left, right };
    match.battleIndex += 1;
    mountBattle(left, right, match);
  }

  function chooseWinner(side) {
    const match = state.activeMatch;
    if (!match || !match.currentBattle) {
      return;
    }

    const winner = side === "left" ? match.currentBattle.left : match.currentBattle.right;
    const loser = side === "left" ? match.currentBattle.right : match.currentBattle.left;
    match.nextRoundQueue.push(winner);
    elements.battleHint.textContent = `${winner.name} supera ${loser.name}.`;
    showBattle();
  }

  function skipBattle() {
    const match = state.activeMatch;
    if (!match || !match.currentBattle) {
      return;
    }

    const winner = Math.random() > 0.5 ? match.currentBattle.left : match.currentBattle.right;
    match.nextRoundQueue.push(winner);
    elements.battleHint.textContent = `Skip attivo: passa ${winner.name}.`;
    showBattle();
  }

  function showChampion(champion) {
    if (!state.activeMatch) {
      return;
    }

    elements.arenaMatch.classList.add("hidden");
    elements.championPanel.classList.remove("hidden");
    elements.championImage.src = champion.image;
    elements.championName.textContent = champion.name;
    elements.championDetail.textContent = `${state.activeMatch.world.title} incorona ${champion.name}.`;
    elements.battleProgress.textContent = "Campione deciso";
    state.activeMatch = null;
  }

  function getRandomWorld() {
    return state.worlds[Math.floor(Math.random() * state.worlds.length)];
  }

  function uniqueEntries(lines, prompt) {
    const seen = new Set();
    const entries = [];

    lines.forEach((line) => {
      const raw = line.trim();
      if (!raw) {
        return;
      }

      const pieces = raw.split("|").map((part) => part.trim());
      const name = pieces[0] || "";
      if (!name) {
        return;
      }

      const key = name.toLowerCase();
      if (seen.has(key)) {
        return;
      }
      seen.add(key);

      const detail = pieces[1] || prompt;
      const image = pieces[2] || makeImage(`${name}-${detail}`);
      entries.push({ name, detail, image });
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

  async function init() {
    const customWorlds = loadCustomWorlds();
    state.worlds = [...featuredWorlds, ...customWorlds].map((world) => normalizeWorld(world));
    await hydrateWorldImages(state.worlds.filter((world) => featuredWorlds.some((item) => item.id === world.id)));
    renderWorlds();
    resetArena();

    elements.startRandom.addEventListener("click", () => {
      const randomWorld = getRandomWorld();
      if (randomWorld) {
        startMatch(randomWorld);
      }
    });

    elements.jumpCreator.addEventListener("click", () => {
      document.getElementById("creator").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    elements.choiceLeft.addEventListener("click", () => chooseWinner("left"));
    elements.choiceRight.addEventListener("click", () => chooseWinner("right"));
    elements.skipBattle.addEventListener("click", () => skipBattle());

    elements.playAgain.addEventListener("click", () => {
      const randomWorld = getRandomWorld();
      if (randomWorld) {
        startMatch(randomWorld);
      }
    });

    elements.exitArena.addEventListener("click", () => {
      setArenaLive(false);
      elements.battleProgress.textContent = state.activeMatch ? "Partita in pausa" : "Nessuna partita caricata";
    });

    elements.creatorForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(elements.creatorForm);

      try {
        const world = createCustomWorld({
          title: String(formData.get("title") || "").trim(),
          prompt: String(formData.get("prompt") || "").trim(),
          entries: String(formData.get("entries") || "").split(/\r?\n/),
        });

        const existingCustomWorlds = loadCustomWorlds();
        existingCustomWorlds.unshift(world);
        saveCustomWorlds(existingCustomWorlds);
        state.worlds = [...featuredWorlds, ...existingCustomWorlds].map((item) => normalizeWorld(item));
        renderWorlds();
        startMatch(world);
        elements.creatorMessage.textContent = `Tema creato: ${world.title}. Salvato nel browser.`;
        elements.creatorForm.reset();
      } catch (error) {
        elements.creatorMessage.textContent = error instanceof Error ? error.message : "Impossibile creare il tema.";
      }
    });
  }

  init();
})();