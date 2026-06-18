const scenes = {
  start: document.querySelector("#startScene"),
  candles: document.querySelector("#candlesScene"),
  memories: document.querySelector("#memoriesScene"),
  letter: document.querySelector("#letterScene"),
  proposal: document.querySelector("#proposalScene"),
};

const mediaSources = [
  { type: "video", src: "assets/43045320e8304600afe5a63c17c8bea1.mov", label: "A little motion, a lot of love" },
  { type: "image", src: "assets/photo 1.png", label: "Sunshine in one picture" },
  { type: "image", src: "assets/photo 2.jpg", label: "My favorite view" },
  { type: "image", src: "assets/photo 3.jpg", label: "Us, always" },
  { type: "image", src: "assets/photo 4.jpg", label: "That face I love" },
  { type: "image", src: "assets/photo 5.jpg", label: "My whole heart" },
];

const fallbackMemories = [
  "The day I knew",
  "Your smile",
  "Our little world",
  "Every laugh",
  "My safest place",
  "Forever starts here",
  "My favorite person",
  "Us, always",
];

const startButton = document.querySelector("#startButton");
const candles = [...document.querySelectorAll(".candle")];
const blowMeter = document.querySelector("#blowMeter");
const micStatus = document.querySelector("#micStatus");
const manualBlowButton = document.querySelector("#manualBlowButton");
const memoryGrid = document.querySelector("#memoryGrid");
const letterButton = document.querySelector("#letterButton");
const proposalButton = document.querySelector("#proposalButton");
const noButton = document.querySelector("#noButton");
const yesButton = document.querySelector("#yesButton");
const answerRow = document.querySelector("#answerRow");
const finalMessage = document.querySelector("#finalMessage");
const fireworksCanvas = document.querySelector("#fireworks");
const fireworksContext = fireworksCanvas.getContext("2d");
const loveSky = document.querySelector("#loveSky");
const musicToggle = document.querySelector("#musicToggle");
const backgroundMusic = document.querySelector("#backgroundMusic");
const musicStartAt = 25;
backgroundMusic.volume = 0.58;

let audioContext;
let analyser;
let microphone;
let samples;
let blowScore = 0;
let candlesOut = false;
let fireworks = [];
let fireworksRunning = false;

function showScene(name) {
  Object.values(scenes).forEach((scene) => scene.classList.remove("active"));
  scenes[name].classList.add("active");
}

startButton.addEventListener("click", async () => {
  showScene("candles");
  startMusic();
  await startListening();
});

backgroundMusic.addEventListener("canplaythrough", () => {
  musicToggle.classList.remove("hidden");
});

backgroundMusic.addEventListener("ended", () => {
  backgroundMusic.currentTime = musicStartAt;
  startMusic();
});

backgroundMusic.addEventListener("error", () => {
  musicToggle.classList.add("hidden");
});

musicToggle.addEventListener("click", () => {
  if (backgroundMusic.paused) {
    startMusic();
  } else {
    backgroundMusic.pause();
    musicToggle.classList.remove("playing");
    musicToggle.textContent = "Music";
  }
});

function startMusic() {
  if (backgroundMusic.currentTime < musicStartAt) {
    backgroundMusic.currentTime = musicStartAt;
  }

  backgroundMusic.play().then(() => {
    musicToggle.classList.remove("hidden");
    musicToggle.classList.add("playing");
    musicToggle.textContent = "Playing";
  }).catch(() => {
    musicToggle.classList.remove("playing");
    musicToggle.textContent = "Tap music";
  });
}

manualBlowButton.addEventListener("click", finishCandles);

async function startListening() {
  if (!navigator.mediaDevices?.getUserMedia) {
    micStatus.textContent = "This browser needs the backup button.";
    manualBlowButton.classList.remove("hidden");
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    });

    audioContext = new AudioContext();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 2048;
    microphone = audioContext.createMediaStreamSource(stream);
    microphone.connect(analyser);
    samples = new Uint8Array(analyser.fftSize);
    micStatus.textContent = "Blow toward the candles.";
    detectBlow();
    setTimeout(() => {
      if (!candlesOut) manualBlowButton.classList.remove("hidden");
    }, 9000);
  } catch (error) {
    micStatus.textContent = "Voice was blocked, so use the backup.";
    manualBlowButton.classList.remove("hidden");
  }
}

function detectBlow() {
  if (!analyser || candlesOut) return;

  analyser.getByteTimeDomainData(samples);
  let total = 0;

  for (const sample of samples) {
    const centered = (sample - 128) / 128;
    total += centered * centered;
  }

  const rms = Math.sqrt(total / samples.length);
  const level = Math.min(1, Math.max(0, (rms - 0.025) * 8));
  blowMeter.style.width = `${Math.round(level * 100)}%`;

  blowScore = level > 0.34 ? blowScore + level : Math.max(0, blowScore - 0.08);

  if (blowScore > 8) {
    finishCandles();
    return;
  }

  requestAnimationFrame(detectBlow);
}

function finishCandles() {
  if (candlesOut) return;
  candlesOut = true;
  blowMeter.style.width = "100%";
  micStatus.textContent = "Wish granted.";
  candles.forEach((candle, index) => {
    setTimeout(() => candle.classList.add("out"), index * 130);
  });
  setTimeout(() => {
    buildMemories();
    showScene("memories");
  }, 1400);
}

function buildMemories() {
  memoryGrid.innerHTML = "";
  const entries = mediaSources.length ? mediaSources : fallbackMemories.map((label) => ({ label }));

  entries.slice(0, 8).forEach((entry, index) => {
    const card = document.createElement("figure");
    card.className = "memory-card";
    card.style.setProperty("--tilt", `${[-3, 2, -1, 3, 1, -2, 2, -3][index] || 0}deg`);
    card.style.animationDelay = `${index * 120}ms`;

    if (entry.src && entry.type === "video") {
      const video = document.createElement("video");
      video.src = entry.src;
      video.autoplay = true;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      card.append(video);
    } else if (entry.src) {
      const image = document.createElement("img");
      image.src = entry.src;
      image.alt = entry.label || "A memory together";
      card.append(image);
    } else {
      card.classList.add("placeholder");
      card.dataset.label = entry.label;
    }

    memoryGrid.append(card);
  });
}

letterButton.addEventListener("click", () => showScene("letter"));
proposalButton.addEventListener("click", () => showScene("proposal"));

function dodgeNoButton(pointerX, pointerY) {
  const noRect = noButton.getBoundingClientRect();
  const rowRect = answerRow.getBoundingClientRect();
  const centerX = noRect.left + noRect.width / 2;
  const centerY = noRect.top + noRect.height / 2;
  const distance = Math.hypot(pointerX - centerX, pointerY - centerY);

  if (distance > 150) return;

  const maxLeft = Math.max(0, rowRect.width - noRect.width);
  const maxTop = Math.max(0, rowRect.height - noRect.height);
  const nextLeft = Math.random() * maxLeft;
  const nextTop = Math.random() * maxTop;

  noButton.style.left = `${nextLeft}px`;
  noButton.style.top = `${nextTop}px`;
}

document.addEventListener("pointermove", (event) => {
  if (scenes.proposal.classList.contains("active")) {
    dodgeNoButton(event.clientX, event.clientY);
  }
});

noButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  const rowRect = answerRow.getBoundingClientRect();
  dodgeNoButton(rowRect.left + Math.random() * rowRect.width, rowRect.top + Math.random() * rowRect.height);
});

yesButton.addEventListener("click", () => {
  finalMessage.classList.remove("hidden");
  yesButton.textContent = "Forever yes";
  noButton.classList.add("hidden");
  showLoveSky();
  launchFireworks();
});

function showLoveSky() {
  loveSky.classList.remove("hidden");
  loveSky.style.animation = "none";
  loveSky.offsetHeight;
  loveSky.style.animation = "";
  setTimeout(() => loveSky.classList.add("hidden"), 5000);
}

function sizeFireworksCanvas() {
  fireworksCanvas.width = window.innerWidth * window.devicePixelRatio;
  fireworksCanvas.height = window.innerHeight * window.devicePixelRatio;
  fireworksContext.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

window.addEventListener("resize", sizeFireworksCanvas);
sizeFireworksCanvas();

function launchFireworks() {
  fireworksRunning = true;
  for (let i = 0; i < 10; i += 1) {
    setTimeout(createBurst, i * 260);
  }
  animateFireworks();
}

function createBurst() {
  const colors = ["#5c7cff", "#4fd1c5", "#8e7dff", "#ffffff", "#68e1fd"];
  const x = window.innerWidth * (0.15 + Math.random() * 0.7);
  const y = window.innerHeight * (0.14 + Math.random() * 0.42);

  for (let i = 0; i < 62; i += 1) {
    const angle = (Math.PI * 2 * i) / 62;
    const speed = 2.2 + Math.random() * 5.4;
    fireworks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 80 + Math.random() * 34,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 2 + Math.random() * 2.8,
    });
  }
}

function animateFireworks() {
  fireworksContext.clearRect(0, 0, window.innerWidth, window.innerHeight);

  fireworks = fireworks.filter((spark) => {
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.vy += 0.045;
    spark.life -= 1;

    fireworksContext.globalAlpha = Math.max(0, spark.life / 90);
    fireworksContext.fillStyle = spark.color;
    fireworksContext.beginPath();
    fireworksContext.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
    fireworksContext.fill();

    return spark.life > 0;
  });

  fireworksContext.globalAlpha = 1;

  if (fireworks.length || fireworksRunning) {
    if (!fireworks.length) fireworksRunning = false;
    requestAnimationFrame(animateFireworks);
  }
}
