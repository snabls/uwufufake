<template>
  <form @submit.prevent="handleSubmit" class="creator-form">
    <label>
      <span>Titolo tema</span>
      <input v-model="form.title" name="title" type="text" maxlength="60" placeholder="Esempio: Regine del pop" required />
    </label>
    <label>
      <span>Prompt</span>
      <input v-model="form.prompt" name="prompt" type="text" maxlength="90" placeholder="Esempio: Chi vince la sfida?" required />
    </label>
    <label class="full-span">
      <span>Sfidanti</span>
      <textarea
        v-model="form.entries"
        name="entries"
        rows="8"
        placeholder="Elisa Maino | TikToker | /immagini/elisa.jpg\nChiara Ferragni | Imprenditrice | /immagini/chiara.png"
        required
      ></textarea>
    </label>
    <div class="creator-actions full-span">
      <button class="button primary" type="submit">Crea e gioca</button>
      <p :class="{'notice': isError}">{{ message }}</p>
    </div>
  </form>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useWorlds } from '../composables/useWorlds';

const props = defineProps({
  useWorldsInstance: Object
});

const emit = defineEmits(['play']);

const form = reactive({
  title: '',
  prompt: '',
  entries: ''
});

const message = ref('Minimo 4 sfidanti unici. Se non passi una foto, viene generata automaticamente.');
const isError = ref(false);

const { createCustomWorld, addCustomWorld } = props.useWorldsInstance;

function handleSubmit() {
  try {
    const lines = form.entries.split(/\r?\n/);
    const newWorld = createCustomWorld({
      title: form.title,
      prompt: form.prompt,
      entries: lines
    });
    
    addCustomWorld(newWorld);
    
    message.value = `Tema creato: ${newWorld.title}. Salvato nel browser.`;
    isError.value = false;
    
    // reset form
    form.title = '';
    form.prompt = '';
    form.entries = '';

    emit('play', newWorld);
  } catch (error) {
    message.value = error.message || "Impossibile creare il tema.";
    isError.value = true;
  }
}
</script>
