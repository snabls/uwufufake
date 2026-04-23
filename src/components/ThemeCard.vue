<template>
  <article class="world-card">
    <header>
      <div>
        <p class="eyebrow">{{ world.theme }}</p>
        <h4>{{ world.title }}</h4>
      </div>
      <span class="pill">{{ world.entries.length }} entries</span>
    </header>

    <p class="card-subtext">{{ world.prompt }}</p>

    <div class="world-thumbs">
      <div v-for="entry in previewEntries" :key="entry.name" class="world-thumb">
        <img :src="entry.image" :alt="entry.name" loading="lazy" />
        <span>{{ entry.name }}</span>
      </div>
    </div>

    <div class="world-entry-names">
      <span v-for="entry in nameEntries" :key="entry.name" class="pill">{{ entry.name }}</span>
    </div>

    <div class="card-meta">
      <span class="pill">Single elimination</span>
      <span class="pill">Con foto</span>
    </div>

    <button class="button primary" type="button" @click="$emit('play', world)">
      Gioca questo tema
    </button>
  </article>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  world: {
    type: Object,
    required: true
  }
});

defineEmits(['play']);

const previewEntries = computed(() => {
  return props.world.entries.slice(0, 4);
});

const nameEntries = computed(() => {
  return props.world.entries.slice(0, 6);
});
</script>
