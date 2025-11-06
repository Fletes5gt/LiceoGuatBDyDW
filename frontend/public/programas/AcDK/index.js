// Variables principales
const numberOfDrumButtons = document.querySelectorAll(".drum").length;
let volume = 0.5;
let isRecording = false;
let recordedSequence = [];
let recordingStartTime = 0;

// --- Control de Volumen ---
document.getElementById("volume").addEventListener("input", function(e) {
  volume = parseFloat(e.target.value);
});

// --- Funcionalidad de Grabación y Reproducción ---
document.getElementById("record-button").addEventListener("click", function() {
  if (isRecording) {
    isRecording = false;
    this.innerText = "🔴 Grabar";
    console.log("Grabación finalizada:", recordedSequence);
  } else {
    isRecording = true;
    recordedSequence = [];
    recordingStartTime = Date.now();
    this.innerText = "⏹️ Detener";
    console.log("Grabando...");
  }
});

document.getElementById("play-button").addEventListener("click", function() {
  if (recordedSequence.length > 0) {
    playSequence(recordedSequence);
  } else {
    alert("No hay nada grabado. ¡Toca algo primero!");
  }
});

document.getElementById("clear-button").addEventListener("click", function() {
  recordedSequence = [];
  console.log("Grabación limpiada.");
  alert("La secuencia ha sido limpiada.");
});

function playSequence(sequence) {
  if (sequence.length === 0) return;
  
  let delay = 0;
  for (let i = 0; i < sequence.length; i++) {
    const { key, timestamp } = sequence[i];
    const prevTimestamp = i > 0 ? sequence[i - 1].timestamp : 0;
    
    delay += timestamp - prevTimestamp;
    
    setTimeout(() => {
      makeSound(key);
      buttonAnimation(key);
      showSoundName(key);
    }, delay);
  }
}

// --- Jam Mode ---
document.getElementById("jam-button").addEventListener("click", function(){
  const sound = ['w', 'a', 's', 'd', 'j', 'k', 'l'];
  const randomSound = sound[Math.floor(Math.random() * sound.length)];
  handleDrum(randomSound);
});

// --- Detección de clics y teclas ---
function handleDrum(key) {
  makeSound(key);
  buttonAnimation(key);
  showSoundName(key);
  
  if (isRecording) {
    const timestamp = Date.now() - recordingStartTime;
    recordedSequence.push({ key: key, timestamp: timestamp });
  }
}

for (let i = 0; i < numberOfDrumButtons; i++) {
  document.querySelectorAll(".drum")[i].addEventListener("click", function() {
    const key = this.innerHTML;
    handleDrum(key);
  });
}

document.addEventListener("keypress", function(event) {
  const key = event.key.toLowerCase();
  if (["w", "a", "s", "d", "j", "k", "l"].includes(key)) {
    handleDrum(key);
  }
});

// --- Funciones de soporte ---
// función para reproducir sonido y el control de volumen
function makeSound(key) {
  let audio;
  switch (key) {
    case "w": audio = new Audio("sounds/tom-1.mp3");
      break;
    case "a":
      audio = new Audio("sounds/tom-2.mp3");
      break;
    case "s":
      audio = new Audio("sounds/tom-3.mp3");
      break;
    case "d":
      audio = new Audio("sounds/tom-4.mp3");
      break;
    case "j":
      audio = new Audio("sounds/snare.mp3");
      break;
    case "k":
      audio = new Audio("sounds/crash.mp3");
      break;
    case "l":
      audio = new Audio("sounds/kick-bass.mp3");
      break;
    default:
      console.log(key);
      return;
  }
  audio.volume = volume;
  audio.play().catch(error => console.error("Error al reproducir el sonido:", error));
}

function buttonAnimation(currentKey) {
  const activeButton = document.querySelector("." + currentKey);
  if (!activeButton) return;
  activeButton.classList.add("pressed");
  setTimeout(() => {
    activeButton.classList.remove("pressed");
  }, 150);
}

function showSoundName(key) {
  const soundDisplay = document.getElementById("sound-display");
  const button = document.querySelector("." + key);
  const soundName = button ? button.getAttribute("data-sound") : "Desconocido";

  soundDisplay.innerText = "Sonido: " + soundName;
  soundDisplay.style.opacity = 1;
  setTimeout(() => {
    soundDisplay.style.opacity = 0;
  }, 1000);
}