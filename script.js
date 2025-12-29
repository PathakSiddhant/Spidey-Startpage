const spideyWrapper = document.getElementById("spidey-wrapper");
const webString = document.getElementById("web-string");
const giantWeb = document.getElementById("giant-web");
const webSvg = document.querySelector(".spider-web-svg");
const icons = document.querySelectorAll(".icon-node");
const searchContainer = document.getElementById("search-container");
const spideyImgElement = document.getElementById("spidey-img");

// Weather & Music Elements
const weatherIcon = document.getElementById("weather-icon");
const weatherTemp = document.getElementById("weather-temp");
const weatherDesc = document.getElementById("weather-desc");
const musicWidget = document.getElementById("music-widget");
const playIcon = document.getElementById("play-icon");
const trackNameEl = document.getElementById("track-name");
const artistNameEl = document.getElementById("artist-name");

// Audio Elements
const audioOpen = document.getElementById("audio-open");
const audioClose = document.getElementById("audio-close");
const audioEmpty = document.getElementById("audio-empty"); 
const audioReload = document.getElementById("audio-reload"); 

// --- VARIABLES ---
let isDragging = false;
let startY = 0;
let isOpen = false;
let hasMoved = false;
let isMusicPlaying = false;

// Theme Logic
const themes = ["classic", "theme-symbiote", "theme-miles"];
const savedThemeIndex = localStorage.getItem("spideyThemeIndex");
let currentThemeIndex = savedThemeIndex ? parseInt(savedThemeIndex) : 0;

// Config
const SCREEN_H = window.innerHeight;
const DRAG_LIMIT = SCREEN_H * 0.7;

// --- MUSIC PLAYLIST ---
const playlist = [
  { title: "LOFI BEATS", artist: "LOFI GIRL", videoId: "jfKfPfyJRdk" },
  { title: "SUNFLOWER", artist: "POST MALONE", videoId: "ApXoWvfEYVU" },
  { title: "WHAT'S UP DANGER", artist: "BLACKWAY", videoId: "sfCeJ4b84yI" },
];
let currentTrackIndex = 0;
let player;

// --- LOAD YOUTUBE API ---
const tag = document.createElement("script");
tag.src = "https://www.youtube.com/iframe_api";
const firstScriptTag = document.getElementsByTagName("script")[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

function onYouTubeIframeAPIReady() {
  player = new YT.Player("youtube-player", {
    height: "10",
    width: "10",
    videoId: playlist[currentTrackIndex].videoId,
    playerVars: {
      playsinline: 1,
      controls: 0,
      disablekb: 1,
      origin: window.location.origin,
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange,
      onError: onPlayerError,
    },
  });
}

function onPlayerReady(event) {
  event.target.setVolume(100);
  event.target.unMute();
  updateMusicUI();
}
function onPlayerError(event) {
  if (event.data === 150 || event.data === 101) nextTrack();
}
function onPlayerStateChange(event) {
  if (event.data == YT.PlayerState.ENDED) nextTrack();
}

// --- MUSIC CONTROLS ---
function toggleMusicState() {
  if (!player || !player.playVideo) return;
  if (isMusicPlaying) {
    player.pauseVideo();
    isMusicPlaying = false;
    musicWidget.classList.remove("music-active");
    playIcon.classList.remove("fa-pause");
    playIcon.classList.add("fa-play");
  } else {
    player.playVideo();
    isMusicPlaying = true;
    musicWidget.classList.add("music-active");
    playIcon.classList.remove("fa-play");
    playIcon.classList.add("fa-pause");
  }
}
function nextTrack() {
  currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
  loadTrack();
}
function prevTrack() {
  currentTrackIndex =
    (currentTrackIndex - 1 + playlist.length) % playlist.length;
  loadTrack();
}
function loadTrack() {
  if (!player) return;
  player.loadVideoById(playlist[currentTrackIndex].videoId);
  updateMusicUI();
  if (isMusicPlaying) {
    musicWidget.classList.add("music-active");
    playIcon.classList.remove("fa-play");
    playIcon.classList.add("fa-pause");
  }
}
function updateMusicUI() {
  trackNameEl.innerText = playlist[currentTrackIndex].title;
  artistNameEl.innerText = playlist[currentTrackIndex].artist;
}

// --- DRAG LOGIC ---
spideyWrapper.addEventListener("mousedown", startDrag);
window.addEventListener("mousemove", onDrag);
window.addEventListener("mouseup", endDrag);

function startDrag(e) {
  if (e.target.tagName === "INPUT") return;
  if (
    e.target.closest("#music-widget") ||
    e.target.closest("#theme-btn") ||
    e.target.closest("#mission-trigger-btn") ||
    e.target.closest("#todo-overlay")
  )
    return;
  isDragging = true;
  hasMoved = false;
  startY = e.clientY;
  spideyWrapper.style.transition = "none";
  webString.style.transition = "none";
  giantWeb.style.transition = "none";
}
function onDrag(e) {
  if (!isDragging) return;
  const currentY = e.clientY;
  let dragDelta = currentY - startY;
  if (Math.abs(dragDelta) > 5) hasMoved = true;
  let newProgress = 0;
  if (!isOpen) {
    if (dragDelta < 0) dragDelta = 0;
    if (dragDelta > DRAG_LIMIT) dragDelta = DRAG_LIMIT;
    newProgress = dragDelta / DRAG_LIMIT;
  } else {
    if (dragDelta > 0) dragDelta = 0;
    if (dragDelta < -DRAG_LIMIT) dragDelta = -DRAG_LIMIT;
    newProgress = 1 + dragDelta / DRAG_LIMIT;
  }
  updateUI(newProgress);
}
function endDrag(e) {
  if (!isDragging) return;
  isDragging = false;
  enableTransitions();
  if (!hasMoved) {
    if (isOpen) closeMenu();
    else openMenu();
    return;
  }
  const currentY = e.clientY;
  let shouldBeOpen = false;
  if (!isOpen) {
    if (currentY - startY > 150) shouldBeOpen = true;
  } else {
    if (startY - currentY > 150) shouldBeOpen = false;
    else shouldBeOpen = true;
  }
  if (shouldBeOpen) openMenu();
  else closeMenu();
}

// --- HELPER UI ---
function enableTransitions() {
  const t =
    "top 1.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), height 1.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
  spideyWrapper.style.transition = t;
  webString.style.transition = t;
  giantWeb.style.transition =
    "top 1.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
}
function updateUI(progress) {
  if (progress < 0) progress = 0;
  if (progress > 1) progress = 1;
  const currentSpideyTop = 150 + progress * DRAG_LIMIT;
  spideyWrapper.style.top = `${currentSpideyTop}px`;
  webString.style.height = `${currentSpideyTop}px`;
  const webTop = -100 + progress * 100;
  giantWeb.style.top = `${webTop}vh`;
  webSvg.style.opacity = progress;
  searchContainer.style.opacity = progress;
  searchContainer.style.transform = `scale(${0.5 + progress * 0.5})`;
  icons.forEach((icon, index) => {
    let op = progress * 1.5 - index * 0.1;
    icon.style.opacity = Math.max(0, Math.min(1, op));
  });
}
function openMenu() {
  isOpen = true;
  enableTransitions();
  updateUI(1);
  if (audioOpen) {
    audioOpen.currentTime = 0;
    audioOpen.play();
  }
  setTimeout(() => {
    document.querySelector("#search-container input").focus();
  }, 300);
}
function closeMenu() {
  isOpen = false;
  enableTransitions();
  updateUI(0);
  if (audioClose) {
    audioClose.currentTime = 0;
    audioClose.play();
  }
}

// --- CLOCK & THEME ---
function updateClock() {
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  document.getElementById(
    "clock-text"
  ).innerHTML = `${hours}:${minutes} <span style="font-size:16px">${ampm}</span>`;
  document.getElementById("date-text").innerText = now
    .toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    })
    .toUpperCase();
  const h = now.getHours();
  document.getElementById("greeting-text").innerText =
    h >= 5 && h < 12
      ? "GOOD MORNING, HERO"
      : h >= 12 && h < 18
      ? "GOOD AFTERNOON, HERO"
      : h >= 18 && h < 22
      ? "GOOD EVENING, SPIDEY"
      : "LATE NIGHT PROTOCOL";
}
setInterval(updateClock, 1000);
updateClock();

function switchTheme() {
  if (document.body.classList.contains("theme-secret-venom")) {
    document.body.classList.remove("theme-secret-venom");
    webString.style.background = "";
    webString.style.boxShadow = "";
  }
  document.body.classList.remove(themes[currentThemeIndex]);
  currentThemeIndex = (currentThemeIndex + 1) % themes.length;
  const newTheme = themes[currentThemeIndex];
  document.body.classList.add(newTheme);
  if (newTheme === "theme-symbiote") spideyImgElement.src = "venom.png";
  else if (newTheme === "theme-miles") spideyImgElement.src = "miles.png";
  else spideyImgElement.src = "spidey.png";
  localStorage.setItem("spideyThemeIndex", currentThemeIndex);
  if (audioOpen) {
    const clone = audioOpen.cloneNode();
    clone.volume = 0.5;
    clone.play();
  }
  // Refresh fluid UI to match theme
  updateFluidUI();
}
function initTheme() {
  const savedTheme = themes[currentThemeIndex];
  document.body.classList.add(savedTheme);
  if (savedTheme === "theme-symbiote") spideyImgElement.src = "venom.png";
  else if (savedTheme === "theme-miles") spideyImgElement.src = "miles.png";
  else spideyImgElement.src = "spidey.png";
  updateMusicUI();
}
initTheme();

// --- WEATHER SYSTEM (JAIPUR FIXED) ---
function initWeather() {
  // Browser location options: 5 second wait max
  const options = {
    enableHighAccuracy: false,
    timeout: 5000, 
    maximumAge: 0
  };

  if (navigator.geolocation) {
    // Koshish karo location lene ki, agar fail ho ya time lage toh Jaipur use karo
    navigator.geolocation.getCurrentPosition(fetchWeather, useDefaultWeather, options);
  } else {
    useDefaultWeather();
  }
}

// Fallback: Agar GPS fail ho jaye, toh Jaipur dikhao
function useDefaultWeather() {
  console.log("Using Default Location (Jaipur)");
  const defaultPosition = {
    coords: {
      latitude: 26.9124, // Jaipur Latitude
      longitude: 75.7873 // Jaipur Longitude
    }
  };
  fetchWeather(defaultPosition);
}

function fetchWeather(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;
  
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;

  fetch(url)
    .then((res) => {
        if (!res.ok) throw new Error("Weather API Failed");
        return res.json();
    })
    .then((data) => {
      console.log("Weather Data Loaded:", data); 
      
      // Temperature Update
      if(weatherTemp) weatherTemp.innerText = `${Math.round(data.current_weather.temperature)}°C`;
      
      // Weather Description Logic
      const code = data.current_weather.weathercode;
      let desc = "CLEAR";
      let iconClass = "fas fa-sun";

      // Codes interpretation (WMO codes)
      if (code === 0) {
        desc = "CLEAR SKY";
        iconClass = "fas fa-sun";
      } else if (code < 4) {
        desc = "CLOUDY";
        iconClass = "fas fa-cloud-sun";
      } else if (code < 60) {
        desc = "FOGGY";
        iconClass = "fas fa-smog";
      } else if (code < 80) {
        desc = "RAINY";
        iconClass = "fas fa-cloud-rain";
      } else if (code < 95) {
        desc = "STORM";
        iconClass = "fas fa-bolt";
      } else {
        desc = "THUNDER";
        iconClass = "fas fa-poo-storm";
      }

      if(weatherDesc) weatherDesc.innerText = desc;
      if(weatherIcon) weatherIcon.className = iconClass;
    })
    .catch((err) => {
      console.error("Weather Error:", err);
      if(weatherDesc) weatherDesc.innerText = "OFFLINE";
      if(weatherIcon) weatherIcon.className = "fas fa-wifi";
    });
}

// Script load hote hi call karo
initWeather();

// Keyboard
document.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    if (!isOpen && document.activeElement.tagName !== "INPUT") {
      e.preventDefault();
      openMenu();
    }
  }
  if (e.code === "Escape") {
      if (isOpen) closeMenu();
      closeTodoModal(); // Close Todo on Escape as well
  }
});

// PARALLAX (Giant Web + NYC SKYLINE)
const nycSkyline = document.getElementById("nyc-skyline");
document.addEventListener("mousemove", (e) => {
  if (!isOpen) return;
  const x = (window.innerWidth - e.pageX * 2) / 100;
  const y = (window.innerHeight - e.pageY * 2) / 100;
  giantWeb.style.transform = `translateX(${x}px) translateY(${y}px)`;
  if(nycSkyline) {
      nycSkyline.style.transform = `translateX(${x * 0.3}px)`; 
  }
  icons.forEach((icon) => {
    icon.style.transform = `rotate(calc(var(--i)*60deg)) translateY(calc(-1*var(--dist))) rotate(calc(var(--i)*-60deg)) translateX(${
      x * 2
    }px) translateY(${y * 2}px)`;
  });
});

// --- TODO / MISSION MODAL LOGIC (UPDATED) ---
const todoOverlay = document.getElementById('todo-overlay');
const missionInput = document.getElementById("mission-input");
const missionList = document.getElementById("mission-list");
let missions = JSON.parse(localStorage.getItem("spideyMissions")) || [];

function openTodoModal() {
    todoOverlay.classList.add('active');
    setTimeout(() => {
        if(missionInput) missionInput.focus();
    }, 100);
}

function closeTodoModal() {
    todoOverlay.classList.remove('active');
}

// Close on background click
todoOverlay.addEventListener('click', (e) => {
    if (e.target === todoOverlay) {
        closeTodoModal();
    }
});

function renderMissions() {
  missionList.innerHTML = "";
  missions.forEach((mission, index) => {
    const li = document.createElement("li");
    li.className = `mission-item ${mission.completed ? "completed" : ""}`;
    li.innerHTML = `<span class="mission-text" onclick="toggleMission(${index})">${mission.text}</span><i class="fas fa-times delete-btn" onclick="deleteMission(${index})"></i>`;
    missionList.appendChild(li);
  });
  refreshCursorHover();
  localStorage.setItem("spideyMissions", JSON.stringify(missions));
}
function addMission() {
  const text = missionInput.value.trim();
  if (text === "") return;
  missions.push({ text: text, completed: false });
  missionInput.value = "";
  renderMissions();
}
function toggleMission(index) {
  missions[index].completed = !missions[index].completed;
  renderMissions();
}
function deleteMission(index) {
  missions.splice(index, 1);
  renderMissions();
}
missionInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addMission();
});
renderMissions();

// --- WEB SHOOTER + FLUID SYSTEM ---
const shooterCanvas = document.getElementById("shooter-canvas");
const ctx = shooterCanvas.getContext("2d");
let webs = [];
const fluidBar = document.getElementById("fluid-bar");
const fluidContainer = document.getElementById("fluid-container");
let webFluid = 100;

document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "r") {
    if (webFluid < 100) {
      webFluid = 100;
      updateFluidUI();
      if (audioReload) {
        audioReload.currentTime = 0;
        audioReload.play();
      }
    }
  }
});

function resizeCanvas() {
  shooterCanvas.width = window.innerWidth;
  shooterCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

document.addEventListener("click", (e) => {
  // Prevent shooting when clicking UI elements
  if (
    e.target.closest("button") ||
    e.target.closest("input") ||
    e.target.closest("a") ||
    e.target.closest("#spidey-wrapper") ||
    e.target.closest("#theme-btn") ||
    e.target.closest("#mission-trigger-btn") || 
    e.target.closest("#todo-overlay")
  )
    return;

  shootWeb(e.clientX, e.clientY);
});

function shootWeb(targetX, targetY) {
  if (webFluid <= 0) {
    if (audioEmpty) {
      audioEmpty.currentTime = 0;
      audioEmpty.play();
    }
    if(fluidContainer) fluidContainer.classList.add("empty-fluid");
    return;
  }

  webFluid -= 5;
  updateFluidUI();

  const spideyRect = spideyWrapper.getBoundingClientRect();
  const startX = spideyRect.left + spideyRect.width / 2;
  const startY = spideyRect.top + spideyRect.height / 3;

  if (audioOpen) {
    const webSound = audioOpen.cloneNode();
    webSound.volume = 0.2;
    webSound.playbackRate = 1.8;
    webSound.play();
  }

  webs.push({
    x1: startX,
    y1: startY,
    x2: targetX,
    y2: targetY,
    life: 1.0,
    wobble: Math.random() * 5,
  });
}

function updateFluidUI() {
  if (!fluidBar) return;

  fluidBar.style.width = `${webFluid}%`;

  const isMiles = document.body.classList.contains("theme-miles");
  const isSymbiote = document.body.classList.contains("theme-symbiote");

  if (webFluid > 40) {
    // High Level
    if (isMiles) {
      fluidBar.style.backgroundColor = "#FFE031"; 
      fluidBar.style.boxShadow = "0 0 15px #FFE031, 0 0 30px #FFD700";
    } 
    else if (isSymbiote) {
      fluidBar.style.backgroundColor = "#FFFFFF";
      fluidBar.style.boxShadow = "0 0 15px #FFFFFF";
    }
    else {
      fluidBar.style.backgroundColor = ""; 
      fluidBar.style.boxShadow = "";
    }
  } 
  else if (webFluid <= 40 && webFluid > 15) {
    // Medium
    fluidBar.style.backgroundColor = "#ff8800"; 
    fluidBar.style.boxShadow = "0 0 12px #ff8800";
  } 
  else {
    // Critical
    fluidBar.style.backgroundColor = "#ff0000";
    fluidBar.style.boxShadow = "0 0 20px #ff0000";
  }

  if (webFluid <= 0) {
    if (fluidContainer) fluidContainer.classList.add("empty-fluid");
  } else {
    if (fluidContainer) fluidContainer.classList.remove("empty-fluid");
  }
}

function animateWebs() {
  ctx.clearRect(0, 0, shooterCanvas.width, shooterCanvas.height);
  const style = getComputedStyle(document.body);
  const webColor = style.getPropertyValue("--shooter-color").trim();

  for (let i = 0; i < webs.length; i++) {
    let w = webs[i];
    ctx.beginPath();
    ctx.moveTo(w.x1, w.y1);
    let midX = (w.x1 + w.x2) / 2;
    let midY = (w.y1 + w.y2) / 2;
    midX += Math.sin(Date.now() / 100) * w.wobble;
    ctx.quadraticCurveTo(midX, midY, w.x2, w.y2);
    ctx.strokeStyle = webColor;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = w.life;
    ctx.stroke();
    drawImpactWeb(ctx, w.x2, w.y2, webColor, w.life);
    w.life -= 0.015;
  }
  webs = webs.filter((w) => w.life > 0);
  requestAnimationFrame(animateWebs);
}

function drawImpactWeb(ctx, x, y, color, alpha) {
  const r = 12;
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - r, y - r);
  ctx.lineTo(x + r, y + r);
  ctx.moveTo(x + r, y - r);
  ctx.lineTo(x - r, y + r);
  ctx.moveTo(x, y - r);
  ctx.lineTo(x, y + r);
  ctx.moveTo(x - r, y);
  ctx.lineTo(x + r, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y - r / 2);
  ctx.lineTo(x + r / 2, y);
  ctx.lineTo(x, y + r / 2);
  ctx.lineTo(x - r / 2, y);
  ctx.closePath();
  ctx.stroke();
}
animateWebs();

// --- SPIDEY SENSE CURSOR LOGIC ---
const cursor = document.getElementById("custom-cursor");
const cursorDot = document.getElementById("cursor-dot");

document.addEventListener("mousemove", (e) => {
  cursor.style.left = e.clientX + "px";
  cursor.style.top = e.clientY + "px";
  cursorDot.style.left = e.clientX + "px";
  cursorDot.style.top = e.clientY + "px";
});
document.addEventListener("mousedown", () => {
  document.body.classList.add("clicking");
});
document.addEventListener("mouseup", () => {
  document.body.classList.remove("clicking");
});

const hoverTargets = document.querySelectorAll(
  "a, button, input, .icon-node, #spidey-wrapper, #theme-btn, .control-btn, .mission-text, .delete-btn, #mission-trigger-btn, #close-todo-btn"
);
hoverTargets.forEach((target) => {
  target.addEventListener("mouseenter", () =>
    document.body.classList.add("hovering")
  );
  target.addEventListener("mouseleave", () =>
    document.body.classList.remove("hovering")
  );
});
function refreshCursorHover() {
  const newTargets = document.querySelectorAll(".mission-text, .delete-btn");
  newTargets.forEach((target) => {
    target.addEventListener("mouseenter", () =>
      document.body.classList.add("hovering")
    );
    target.addEventListener("mouseleave", () =>
      document.body.classList.remove("hovering")
    );
  });
}

// --- EASTER EGG SYSTEM ---
const secretCodes = {
  DANCE: triggerBullyMode,
  VENOM: triggerVenomMode,
  PIZZA: triggerPizzaTime,
};
let keyBuffer = "";
const maxKeyLength = 10;
const easterEggContainer = document.getElementById("easter-egg-container");
const bullyAudio = document.getElementById("bully-audio");
const venomAudio = document.getElementById("venom-audio");
const pizzaAudio = document.getElementById("pizza-audio");

window.addEventListener("keyup", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
  keyBuffer += e.key.toUpperCase();
  if (keyBuffer.length > maxKeyLength)
    keyBuffer = keyBuffer.slice(-maxKeyLength);
  for (const code in secretCodes) {
    if (keyBuffer.endsWith(code)) {
      secretCodes[code]();
      keyBuffer = "";
      break;
    }
  }
});

function triggerBullyMode() {
  if (easterEggContainer.classList.contains("bully-time")) return;
  spideyWrapper.classList.add("hide-spidey");
  easterEggContainer.classList.add("bully-time");
  bullyAudio.currentTime = 0;
  bullyAudio.play();
  setTimeout(() => {
    easterEggContainer.classList.remove("bully-time");
    spideyWrapper.classList.remove("hide-spidey");
    bullyAudio.pause();
  }, 6000);
}

function triggerVenomMode() {
  venomAudio.currentTime = 0;
  venomAudio.play();
  document.body.classList.add("venom-shake");
  setTimeout(() => {
    document.body.classList.remove("venom-shake");
  }, 1000);
  document.body.classList.remove("classic", "theme-symbiote", "theme-miles");
  document.body.classList.add("theme-secret-venom");
  spideyImgElement.src = "venom-hanging.png";
  webString.style.background =
    "linear-gradient(to bottom, rgba(50,50,50,0.5), #a0a0a0)";
  webString.style.boxShadow = "0 0 10px #a0a0a0";
}

function triggerPizzaTime() {
  pizzaAudio.currentTime = 0;
  pizzaAudio.play();
}