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

// --- FIXED MUSIC PLAYER (MANIFEST V3 COMPATIBLE) ---
// Isme hum YouTube API script load karne ke bajaye direct Iframe use karenge
function createIframePlayer() {
    const container = document.getElementById("youtube-player");
    container.innerHTML = `<iframe id="yt-iframe" width="10" height="10" 
        src="https://www.youtube.com/embed/${playlist[currentTrackIndex].videoId}?enablejsapi=1&autoplay=0&controls=0" 
        frameborder="0" style="display:none"></iframe>`;
}

function sendYTCommand(func) {
    const iframe = document.getElementById("yt-iframe");
    if (iframe) {
        iframe.contentWindow.postMessage(JSON.stringify({
            event: 'command',
            func: func
        }), '*');
    }
}

function toggleMusicState() {
    if (isMusicPlaying) {
        sendYTCommand('pauseVideo');
        isMusicPlaying = false;
        musicWidget.classList.remove("music-active");
        playIcon.className = "fas fa-play";
    } else {
        sendYTCommand('playVideo');
        isMusicPlaying = true;
        musicWidget.classList.add("music-active");
        playIcon.className = "fas fa-pause";
    }
}

function loadTrack() {
    const iframe = document.getElementById("yt-iframe");
    if(iframe) {
        iframe.src = `https://www.youtube.com/embed/${playlist[currentTrackIndex].videoId}?enablejsapi=1&autoplay=${isMusicPlaying ? 1 : 0}&controls=0`;
    }
    updateMusicUI();
}

function nextTrack() {
    currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
    loadTrack();
}

function prevTrack() {
    currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
    loadTrack();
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
  const t = "top 1.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), height 1.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
  spideyWrapper.style.transition = t;
  webString.style.transition = t;
  giantWeb.style.transition = "top 1.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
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
    audioOpen.play().catch(()=>{});
  }
  setTimeout(() => {
    const input = document.querySelector("#search-container input");
    if(input) input.focus();
  }, 300);
}

function closeMenu() {
  isOpen = false;
  enableTransitions();
  updateUI(0);
  if (audioClose) {
    audioClose.currentTime = 0;
    audioClose.play().catch(()=>{});
  }
}

// --- CLOCK & THEME ---
function updateClock() {
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  document.getElementById("clock-text").innerHTML = `${hours}:${minutes} <span style="font-size:16px">${ampm}</span>`;
  document.getElementById("date-text").innerText = now
    .toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })
    .toUpperCase();
  const h = now.getHours();
  document.getElementById("greeting-text").innerText =
    h >= 5 && h < 12 ? "GOOD MORNING, HERO" : h >= 12 && h < 18 ? "GOOD AFTERNOON, HERO" : h >= 18 && h < 22 ? "GOOD EVENING, SPIDEY" : "LATE NIGHT PROTOCOL";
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
    clone.play().catch(()=>{});
  }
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

// --- WEATHER ---
function initWeather() {
  const options = { enableHighAccuracy: false, timeout: 5000, maximumAge: 0 };
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(fetchWeather, useDefaultWeather, options);
  } else {
    useDefaultWeather();
  }
}
function useDefaultWeather() {
  fetchWeather({ coords: { latitude: 26.9124, longitude: 75.7873 } });
}
function fetchWeather(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      weatherTemp.innerText = `${Math.round(data.current_weather.temperature)}°C`;
      const code = data.current_weather.weathercode;
      let desc = "CLEAR"; let iconClass = "fas fa-sun";
      if (code === 0) { desc = "CLEAR SKY"; iconClass = "fas fa-sun"; }
      else if (code < 4) { desc = "CLOUDY"; iconClass = "fas fa-cloud-sun"; }
      else if (code < 60) { desc = "FOGGY"; iconClass = "fas fa-smog"; }
      else if (code < 80) { desc = "RAINY"; iconClass = "fas fa-cloud-rain"; }
      else if (code < 95) { desc = "STORM"; iconClass = "fas fa-bolt"; }
      else { desc = "THUNDER"; iconClass = "fas fa-poo-storm"; }
      weatherDesc.innerText = desc;
      weatherIcon.className = iconClass;
    })
    .catch(() => {
      weatherDesc.innerText = "OFFLINE";
      weatherIcon.className = "fas fa-wifi";
    });
}
initWeather();

// --- TODO LOGIC ---
const todoOverlay = document.getElementById('todo-overlay');
const missionInput = document.getElementById("mission-input");
const missionList = document.getElementById("mission-list");
let missions = JSON.parse(localStorage.getItem("spideyMissions")) || [];

function openTodoModal() {
  todoOverlay.classList.add('active');
  setTimeout(() => missionInput.focus(), 100);
}
function closeTodoModal() { todoOverlay.classList.remove('active'); }

todoOverlay.addEventListener('click', (e) => { if (e.target === todoOverlay) closeTodoModal(); });

function renderMissions() {
  missionList.innerHTML = "";
  missions.forEach((mission, index) => {
    const li = document.createElement("li");
    li.className = `mission-item ${mission.completed ? "completed" : ""}`;
    
    const span = document.createElement("span");
    span.className = "mission-text";
    span.innerText = mission.text;
    span.addEventListener("click", () => toggleMission(index));
    
    const delBtn = document.createElement("i");
    delBtn.className = "fas fa-times delete-btn";
    delBtn.addEventListener("click", (e) => { e.stopPropagation(); deleteMission(index); });

    li.appendChild(span);
    li.appendChild(delBtn);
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
function toggleMission(index) { missions[index].completed = !missions[index].completed; renderMissions(); }
function deleteMission(index) { missions.splice(index, 1); renderMissions(); }

missionInput.addEventListener("keypress", (e) => { if (e.key === "Enter") addMission(); });
renderMissions();

// --- WEB SHOOTER ---
const shooterCanvas = document.getElementById("shooter-canvas");
const ctx = shooterCanvas.getContext("2d");
let webs = [];
const fluidBar = document.getElementById("fluid-bar");
const fluidContainer = document.getElementById("fluid-container");
let webFluid = 100;

function resizeCanvas() { shooterCanvas.width = window.innerWidth; shooterCanvas.height = window.innerHeight; }
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

document.addEventListener("click", (e) => {
  if (e.target.closest("button, input, a, #spidey-wrapper, #theme-btn, #mission-trigger-btn, #todo-overlay, .control-btn")) return;
  shootWeb(e.clientX, e.clientY);
});

function shootWeb(targetX, targetY) {
  if (webFluid <= 0) {
    if (audioEmpty) { audioEmpty.currentTime = 0; audioEmpty.play().catch(()=>{}); }
    fluidContainer.classList.add("empty-fluid");
    return;
  }
  webFluid -= 5;
  updateFluidUI();
  const spideyRect = spideyWrapper.getBoundingClientRect();
  const startX = spideyRect.left + spideyRect.width / 2;
  const startY = spideyRect.top + spideyRect.height / 3;
  if (audioOpen) {
    const ws = audioOpen.cloneNode(); ws.volume = 0.2; ws.playbackRate = 1.8; ws.play().catch(()=>{});
  }
  webs.push({ x1: startX, y1: startY, x2: targetX, y2: targetY, life: 1.0, wobble: Math.random() * 5 });
}

function updateFluidUI() {
  fluidBar.style.width = `${webFluid}%`;
  const isMiles = document.body.classList.contains("theme-miles");
  const isSym = document.body.classList.contains("theme-symbiote");
  if (webFluid > 40) {
    fluidBar.style.backgroundColor = isMiles ? "#FFE031" : (isSym ? "#FFFFFF" : "");
    fluidBar.style.boxShadow = isMiles ? "0 0 15px #FFE031" : (isSym ? "0 0 15px #FFFFFF" : "");
  } else {
    fluidBar.style.backgroundColor = webFluid <= 15 ? "#ff0000" : "#ff8800";
  }
  webFluid <= 0 ? fluidContainer.classList.add("empty-fluid") : fluidContainer.classList.remove("empty-fluid");
}

function animateWebs() {
  ctx.clearRect(0, 0, shooterCanvas.width, shooterCanvas.height);
  const color = getComputedStyle(document.body).getPropertyValue("--shooter-color").trim();
  webs.forEach(w => {
    ctx.beginPath(); ctx.moveTo(w.x1, w.y1);
    let midX = (w.x1 + w.x2) / 2 + Math.sin(Date.now() / 100) * w.wobble;
    ctx.quadraticCurveTo(midX, (w.y1 + w.y2) / 2, w.x2, w.y2);
    ctx.strokeStyle = color; ctx.globalAlpha = w.life; ctx.stroke();
    drawImpactWeb(ctx, w.x2, w.y2, color, w.life);
    w.life -= 0.015;
  });
  webs = webs.filter(w => w.life > 0);
  requestAnimationFrame(animateWebs);
}
function drawImpactWeb(ctx, x, y, color, alpha) {
  ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.beginPath();
  ctx.moveTo(x-12, y-12); ctx.lineTo(x+12, y+12); ctx.moveTo(x+12, y-12); ctx.lineTo(x-12, y+12); ctx.stroke();
}
animateWebs();

// --- CURSOR & LISTENERS ---
const cursor = document.getElementById("custom-cursor");
const cursorDot = document.getElementById("cursor-dot");
document.addEventListener("mousemove", (e) => {
  cursor.style.left = e.clientX + "px"; cursor.style.top = e.clientY + "px";
  cursorDot.style.left = e.clientX + "px"; cursorDot.style.top = e.clientY + "px";
});
document.addEventListener("mousedown", () => document.body.classList.add("clicking"));
document.addEventListener("mouseup", () => document.body.classList.remove("clicking"));

function refreshCursorHover() {
  document.querySelectorAll("a, button, input, .icon-node, #spidey-wrapper, #theme-btn, .control-btn, .mission-text, .delete-btn, #mission-trigger-btn, #close-todo-btn").forEach(t => {
    t.addEventListener("mouseenter", () => document.body.classList.add("hovering"));
    t.addEventListener("mouseleave", () => document.body.classList.remove("hovering"));
  });
}
refreshCursorHover();

// Static Event Listeners for Extension compatibility
document.getElementById("theme-btn").addEventListener("click", switchTheme);
document.getElementById("mission-trigger-btn").addEventListener("click", openTodoModal);
document.getElementById("close-todo-btn").addEventListener("click", closeTodoModal);
document.getElementById("add-btn").addEventListener("click", addMission);

// MUSIC LISTENERS (MAPPED TO IDS IN HTML)
// Make sure your HTML has IDs like 'play-btn', 'next-btn', 'prev-btn' as provided in previous fixes
const playBtn = document.getElementById("play-btn");
const nextBtn = document.getElementById("next-btn");
const prevBtn = document.getElementById("prev-btn");

if(playBtn) playBtn.addEventListener("click", toggleMusicState);
if(nextBtn) nextBtn.addEventListener("click", nextTrack);
if(prevBtn) prevBtn.addEventListener("click", prevTrack);

// Keyboard
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !isOpen && document.activeElement.tagName !== "INPUT") { e.preventDefault(); openMenu(); }
  if (e.code === "Escape") { closeMenu(); closeTodoModal(); }
  if (e.key.toLowerCase() === "r" && webFluid < 100) { 
      webFluid = 100; updateFluidUI(); 
      if(audioReload) { audioReload.currentTime = 0; audioReload.play().catch(()=>{}); }
  }
});

// Parallax
document.addEventListener("mousemove", (e) => {
  if (!isOpen) return;
  const x = (window.innerWidth - e.pageX * 2) / 100;
  const y = (window.innerHeight - e.pageY * 2) / 100;
  giantWeb.style.transform = `translateX(${x}px) translateY(${y}px)`;
  if(nycSkyline) nycSkyline.style.transform = `translateX(${x * 0.3}px)`;
});

// Easter Eggs
const secretCodes = { DANCE: triggerBullyMode, VENOM: triggerVenomMode, PIZZA: triggerPizzaTime };
let keyBuffer = "";
window.addEventListener("keyup", (e) => {
  if (e.target.tagName === "INPUT") return;
  keyBuffer = (keyBuffer + e.key.toUpperCase()).slice(-10);
  for (const code in secretCodes) { if (keyBuffer.endsWith(code)) { secretCodes[code](); keyBuffer = ""; } }
});

function triggerBullyMode() {
  if (document.getElementById("easter-egg-container").classList.contains("bully-time")) return;
  spideyWrapper.classList.add("hide-spidey");
  document.getElementById("easter-egg-container").classList.add("bully-time");
  const ba = document.getElementById("bully-audio"); ba.currentTime = 0; ba.play().catch(()=>{});
  setTimeout(() => {
    document.getElementById("easter-egg-container").classList.remove("bully-time");
    spideyWrapper.classList.remove("hide-spidey"); ba.pause();
  }, 6000);
}

function triggerVenomMode() {
  const va = document.getElementById("venom-audio"); va.currentTime = 0; va.play().catch(()=>{});
  document.body.classList.add("venom-shake"); setTimeout(() => document.body.classList.remove("venom-shake"), 1000);
  document.body.classList.remove("classic", "theme-symbiote", "theme-miles");
  document.body.classList.add("theme-secret-venom");
  spideyImgElement.src = "venom-hanging.png";
}

function triggerPizzaTime() { 
    const pa = document.getElementById("pizza-audio"); pa.currentTime = 0; pa.play().catch(()=>{}); 
}

// Final Init
createIframePlayer();