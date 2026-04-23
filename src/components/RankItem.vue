<template>
  <article class="ranking-item">
    <header>
      <div>
        <p class="eyebrow">{{ world.theme }}</p>
        <h4>{{ world.title }}</h4>
      </div>
      <span class="ranking-score"><strong>{{ topScore }}</strong> score</span>
    </header>

    <p class="ranking-subtext">{{ world.prompt }}</p>

    <div class="ranking-meta">
      <span v-for="(item, index) in topThree" :key="item.entry.name" class="pill">
        {{ index + 1 }}. {{ item.entry.name }}
      </span>
    </div>

    <button class="button secondary" type="button" @click="$emit('play', world)">
      Apri tema
    </button>
  </article>
</template>

<script setup>
import { computed } from 'vue';
import { useWorlds } from '../composables/useWorlds';

const props = defineProps({
  world: {
    type: Object,
    required: true
  }
});

defineEmits(['play']);

const { scoreForEntry } = useWorlds();

const scores = computed(() => {
  return props.world.entries
    .map((entry) => ({ entry, score: scoreForEntry(entry, props.world.id) }))
    .sort((a, b) => b.score - a.score);
});

const topThree = computed(() => scores.value.slice(0, 3));
const topScore = computed(() => topThree.value[0]?.score || 0);
</script>
