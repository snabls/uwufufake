import { ref, computed } from 'vue';

export function useArena() {
  const activeMatch = ref(null);

  function shuffle(values) {
    const copy = values.slice();
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
    }
    return copy;
  }

  function startMatch(world) {
    activeMatch.value = {
      world,
      round: 1,
      roundQueue: shuffle(world.entries.map((entry) => ({ ...entry }))),
      nextRoundQueue: [],
      currentBattle: null,
      battleIndex: 0,
      totalBattles: 0,
      champion: null,
      message: 'Partita avviata'
    };
    activeMatch.value.totalBattles = Math.ceil(activeMatch.value.roundQueue.length / 2);
    nextBattle();
  }

  function nextBattle() {
    const match = activeMatch.value;
    if (!match) return;

    if (match.roundQueue.length === 1 && match.nextRoundQueue.length === 0) {
      match.champion = match.roundQueue[0];
      match.currentBattle = null;
      match.message = "Campione deciso";
      return;
    }

    if (match.roundQueue.length === 0) {
      if (match.nextRoundQueue.length === 1) {
        match.champion = match.nextRoundQueue[0];
        match.currentBattle = null;
        match.message = "Campione deciso";
        return;
      }

      match.round += 1;
      match.roundQueue = shuffle(match.nextRoundQueue);
      match.nextRoundQueue = [];
      match.currentBattle = null;
      match.battleIndex = 0;
      match.totalBattles = Math.ceil(match.roundQueue.length / 2);
      nextBattle();
      return;
    }

    const left = match.roundQueue.shift();
    const right = match.roundQueue.shift() || null;

    if (!right) {
      match.nextRoundQueue.push(left);
      match.message = `Round ${match.round}: bye`;
      nextBattle();
      return;
    }

    match.currentBattle = { left, right };
    match.battleIndex += 1;
    match.message = `Round ${match.round}`;
  }

  function chooseWinner(side) {
    const match = activeMatch.value;
    if (!match || !match.currentBattle) return;

    const winner = side === "left" ? match.currentBattle.left : match.currentBattle.right;
    match.nextRoundQueue.push(winner);
    nextBattle();
  }

  function skipBattle() {
    const match = activeMatch.value;
    if (!match || !match.currentBattle) return;

    const winner = Math.random() > 0.5 ? match.currentBattle.left : match.currentBattle.right;
    match.nextRoundQueue.push(winner);
    nextBattle();
  }

  function quitMatch() {
    activeMatch.value = null;
  }

  return {
    activeMatch,
    startMatch,
    chooseWinner,
    skipBattle,
    quitMatch
  };
}
