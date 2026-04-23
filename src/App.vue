<template>
  <div :class="{ 'arena-live': arenaLive }">
    <div class="bg-orb bg-orb-a"></div>
    <div class="bg-orb bg-orb-b"></div>

    <header class="topbar">
      <div class="brand">
        <svg class="logo" viewBox="0 0 240 64" role="img" aria-label="uwufufake logo">
          <rect x="2" y="2" width="236" height="60" rx="18" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" />
          <circle cx="24" cy="20" r="4" fill="#ffd27c" />
          <circle cx="44" cy="20" r="4" fill="#ffd27c" />
          <path d="M20 36 C26 48, 42 48, 48 36" fill="none" stroke="#ffd27c" stroke-width="3" stroke-linecap="round" />
          <path d="M70 22 L86 22 L94 34 L102 22 L118 22" fill="none" stroke="#7be0c3" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          <text x="70" y="48" fill="#f6f4ef" font-family="Trebuchet MS, Segoe UI, sans-serif" font-size="26" font-weight="700">uwufufake</text>
        </svg>
        <p class="eyebrow">battle worlds inspired by uwufufu</p>
      </div>
      <nav class="topnav" aria-label="Primary">
        <a href="#featured">Temi</a>
        <a href="#arena" @click="handlePlayRandom(false)">Arena</a>
        <a href="#creator">Creator</a>
      </nav>
    </header>

    <main class="shell">
      <section class="hero panel">
        <div class="hero-copy">
          <p class="eyebrow">world cup duels</p>
          <h2>Scegli chi passa il turno e incorona il vincitore.</h2>
          <p>Un clone di uwufufu con tanti temi popolari, immagini per ogni sfidante e arena a schermo intero.</p>
          <div class="hero-actions">
            <button class="button primary" type="button" @click="handlePlayRandom(true)">Avvia partita casuale</button>
            <a href="#creator" class="button secondary">Crea un tema</a>
          </div>
        </div>
        <div class="hero-card">
          <div class="hero-stat">
            <span>Temi disponibili</span>
            <strong>{{ worlds.length }}</strong>
          </div>
          <div class="hero-stat">
            <span>Arena</span>
            <strong>Full screen</strong>
          </div>
          <div class="hero-stat">
            <span>Formato</span>
            <strong>Eliminazione diretta</strong>
          </div>
        </div>
      </section>

      <section id="featured" class="section-grid">
        <div class="panel section-panel">
          <div class="section-head">
            <div>
              <p class="eyebrow">browse worlds</p>
              <h3>Temi in evidenza</h3>
            </div>
            <p class="section-note">Cartoni animati, Disney, tiktoker italiane, attrici, calciatori e altro.</p>
          </div>
          <div class="world-grid">
            <ThemeCard 
              v-for="world in worlds" 
              :key="world.id" 
              :world="world"
              @play="handlePlayWorld" 
            />
          </div>
        </div>

        <ArenaLive 
          :activeMatch="activeMatch"
          :arenaLive="arenaLive"
          @choose="chooseWinner"
          @skip="skipBattle"
          @play-again="handlePlayRandom(true)"
          @exit="handleExitArena"
        />
      </section>

      <section class="section-grid lower-grid">
        <div id="creator" class="panel section-panel">
          <div class="section-head">
            <div>
              <p class="eyebrow">creator</p>
              <h3>Crea un nuovo tema</h3>
            </div>
            <p class="section-note">Una riga per sfidante. Formato: nome | dettaglio | url immagine (opzionale).</p>
          </div>
          <CreatorForm 
            :useWorldsInstance="{ createCustomWorld, addCustomWorld }" 
            @play="handlePlayWorld" 
          />
        </div>

        <div class="panel section-panel">
          <div class="section-head">
            <div>
              <p class="eyebrow">hall of fame</p>
              <h3>Top picks</h3>
            </div>
            <p class="section-note">Classifica fittizia per ogni tema, aggiornata in base ai seed.</p>
          </div>
          <div class="ranking-list">
            <RankItem 
              v-for="world in worlds" 
              :key="world.id" 
              :world="world" 
              @play="handlePlayWorld"
            />
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useWorlds } from './composables/useWorlds';
import { useArena } from './composables/useArena';
import ThemeCard from './components/ThemeCard.vue';
import RankItem from './components/RankItem.vue';
import CreatorForm from './components/CreatorForm.vue';
import ArenaLive from './components/ArenaLive.vue';

const { worlds, initWorlds, createCustomWorld, addCustomWorld } = useWorlds();
const { activeMatch, startMatch, chooseWinner, skipBattle } = useArena();

const arenaLive = ref(false);

watch(arenaLive, (isLive) => {
  if (isLive) {
    document.body.classList.add('arena-live');
  } else {
    document.body.classList.remove('arena-live');
  }
});

onMounted(async () => {
  await initWorlds();
});

function handlePlayWorld(world) {
  startMatch(world);
  arenaLive.value = true;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handlePlayRandom(launch) {
  if (worlds.value.length === 0) return;
  const randomIndex = Math.floor(Math.random() * worlds.value.length);
  const randomWorld = worlds.value[randomIndex];
  
  if (launch || !activeMatch.value) {
    startMatch(randomWorld);
    arenaLive.value = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function handleExitArena() {
  arenaLive.value = false;
}
</script>

<style>
/* 
Vue allows scoped css or global css. We load global styles in main.js, 
so not adding any scoped or additional styles here unless necessary 
to override the old body.arena-live mapping to div.arena-live if needed. 
Actually we handled body.arena-live in watch up above so global styles work exactly as before!
*/
</style>
