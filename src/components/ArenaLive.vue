<template>
  <aside id="arena" class="panel arena-panel">
    <div class="section-head compact">
      <div>
        <p class="eyebrow">arena</p>
        <h3>Gioca ora</h3>
      </div>
      <div class="arena-actions">
        <span class="badge">{{ progressMessage }}</span>
        <button 
          v-if="arenaLive" 
          @click="exitArena" 
          class="button ghost" 
          type="button">
          Esci full screen
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="!activeMatch" class="empty-state">
      <p>Seleziona un tema o avvia una partita casuale.</p>
    </div>

    <!-- Active Battle -->
    <div v-else-if="activeMatch && activeMatch.currentBattle" class="battle">
      <div class="battle-meta">
        <span>{{ activeMatch.world.title }} | {{ activeMatch.world.prompt }}</span>
        <span>Round {{ activeMatch.round }} · Duel {{ activeMatch.battleIndex }}/{{ activeMatch.totalBattles }}</span>
      </div>
      <div class="battle-players">
        <button class="battle-card" type="button" @click="$emit('choose', 'left')">
          <img :src="activeMatch.currentBattle.left.image" class="battle-image" alt="Sfidante sinistro" loading="lazy" />
          <strong>{{ activeMatch.currentBattle.left.name }}</strong>
        </button>
        <div class="versus">VS</div>
        <button class="battle-card" type="button" @click="$emit('choose', 'right')">
          <img :src="activeMatch.currentBattle.right.image" class="battle-image" alt="Sfidante destro" loading="lazy" />
          <strong>{{ activeMatch.currentBattle.right.name }}</strong>
        </button>
      </div>
      <div class="battle-footer">
        <button class="button secondary" type="button" @click="$emit('skip')">Skip</button>
        <p>Scegli chi passa al turno successivo.</p>
      </div>
    </div>

    <!-- Champion Panel -->
    <div v-else-if="activeMatch && activeMatch.champion" class="champion">
      <img :src="activeMatch.champion.image" class="champion-image" alt="Vincitore" loading="lazy" />
      <p class="eyebrow">winner</p>
      <h4>{{ activeMatch.champion.name }}</h4>
      <p>{{ activeMatch.world.title }} incorona {{ activeMatch.champion.name }}.</p>
      <button class="button primary full" type="button" @click="$emit('play-again')">Gioca ancora</button>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  activeMatch: Object,
  arenaLive: Boolean
});

const emit = defineEmits(['choose', 'skip', 'play-again', 'exit']);

const progressMessage = computed(() => {
  if (!props.activeMatch) return "Nessuna partita caricata";
  if (!props.arenaLive && props.activeMatch) return "Partita in pausa";
  return props.activeMatch.message || "Partita in corso";
});

function exitArena() {
  emit('exit');
}
</script>
