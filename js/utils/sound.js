// js/utils/sound.js – global sound manager

const SoundManager = (() => {
  const correctAudio = new Audio('public/sounds/correct.wav');
  correctAudio.preload = 'auto';

  const wrongAudio = new Audio('public/sounds/wrong.mp3');
  wrongAudio.preload = 'auto';

  function playCorrect() {
    correctAudio.currentTime = 0;
    correctAudio.play().catch(e => console.error('SOUND FAILED:', e.name, e.message));
  }

  function playWrong() {
    wrongAudio.currentTime = 0;
    wrongAudio.play().catch(e => console.error('SOUND FAILED:', e.name, e.message));
  }

  return { playCorrect, playWrong };
})();
