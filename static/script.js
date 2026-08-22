// ---------------------------------------------------------------------------
// Config for the self-assessment ratings
// ---------------------------------------------------------------------------
const EMOTIONS = ["Neutral", "Amusement", "Joy", "Surprise", "Sadness", "Anger", "Anxiety", "Disgust", "Fear"];

const EMOTION_QUESTION_DESCRIPTION = "Select all emotions you felt while watching the main video. You can choose multiple emotions. Selecting \"neutral\" means you did not feel any of the other emotions listed.";

// Simple original 5-step icon guides (low -> high) for each 1-9 scale.
// These are NOT the copyrighted SAM images -- just plain custom icons.
function faceSvg(mouthCurve, browAngle) {
  return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="2"/>
    <circle cx="14" cy="16" r="2" fill="currentColor"/><circle cx="26" cy="16" r="2" fill="currentColor"/>
    <path d="M12 ${26 - browAngle} L18 ${24 - browAngle}" stroke="currentColor" stroke-width="2" fill="none"/>
    <path d="M28 ${26 - browAngle} L22 ${24 - browAngle}" stroke="currentColor" stroke-width="2" fill="none"/>
    <path d="M12 26 Q20 ${26 + mouthCurve} 28 26" stroke="currentColor" stroke-width="2" fill="none"/></svg>`;
}
function boltSvg(size) {
  return `<svg viewBox="0 0 40 40"><path d="M22 2 L${22 - size} 20 L20 20 L${18 + size} 38 L${18 + size + 4} 22 L18 22 Z"
    fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
}
function crownSvg(size) {
  return `<svg viewBox="0 0 40 40"><path d="M6 30 L10 ${30 - size} L20 ${24 - size/2} L30 ${30 - size} L34 30 Z"
    fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
}
function questionSvg(opacity) {
  return `<svg viewBox="0 0 40 40" style="opacity:${opacity}"><circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="2"/>
    <text x="20" y="27" text-anchor="middle" font-size="18" fill="currentColor">?</text></svg>`;
}
function starSvg(opacity) {
  return `<svg viewBox="0 0 40 40" style="opacity:${opacity}"><path d="M20 4 L24 16 L37 16 L26 24 L30 36 L20 28 L10 36 L14 24 L3 16 L16 16 Z"
    fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
}

const SCALES = [
  
  {
    key: "valence", label: "Valence", min: 1, max: 9,
    description: "Think about how good or bad you feel. Low Valence represents feeling <strong>unpleasant, unhappy, sad, or stressed</strong>, while the High Valence represents feeling <strong>pleasant, happy, elated, or joyful</strong>.",
    icons: [faceSvg(-6, 0), faceSvg(-3, 0), faceSvg(0, 0), faceSvg(3, 0), faceSvg(6, 0)],
    anchors: ["Low Valence", "High Valence"],
  },
  {
    key: "arousal", label: "Arousal", min: 1, max: 9,
    description: "Think about your energy, tension, and alertness. Low Arousal represents feeling <strong> inactive, calm, quiet, bored, or uninterested </strong>, High Arousal represents feeling <strong>active, stimulated, alert, excited, or highly activated </strong>",
    icons: [boltSvg(2), boltSvg(5), boltSvg(8), boltSvg(11), boltSvg(14)],
    anchors: ["Low Arousal", "High Arousal"],
  },
  {
    key: "dominance", label: "Dominance", min: 1, max: 9,
    description: "Think about your feeling of control or empowerment during the experience. Low Dominance represents feeling <strong>weak, submissive, or helpless feeling</strong>, while High Dominance represents feeling <strong>in control, empowered, or influential</strong>.",
    icons: [crownSvg(2), crownSvg(5), crownSvg(8), crownSvg(11), crownSvg(14)],
    anchors: ["Low Dominance", "High Dominance"],
  },
  {
  key: "Liking", label: "Liking", min: 1, max: 3,
  description: "How much did you like this movie?",
  icons: [starSvg(0.15), starSvg(0.65), starSvg(1)],
  anchors: ["Disliked", "Neutral", "Liked"],
  },
  {
    key: "predictability", label: "Predictability ", min: 1, max: 9,
    description: "Think about how expected or unexpected the sequence of events in the video felt to you - how much you could anticipate what was going to happen next", // TODO: add your own explanation of what predictability means for this study
    icons: [questionSvg(1), questionSvg(0.75), questionSvg(0.5), questionSvg(0.25), questionSvg(0.1)],
    anchors: ["Low Predictability", "High Predictability"],
  },
  {
    key: "familiarity", label: "Familiarity", min: 1, max: 5,
    description: "Have you seen this movie before?", // TODO: add your own explanation of what familiarity means for this study
    icons: [starSvg(0.15), starSvg(0.4), starSvg(0.65), starSvg(0.85), starSvg(1)],
    anchors: ["Never seen it", "Really familiar"],
  }
];
// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
let participant = "";
let participantInfo = {};
let trials = [];       // [{baseline, main}]
let trialIndex = 0;
let responses = [];
let currentRatings = {};
let trialStartTime = null;
let fullscreenEnabled = true;

const screens = {
  intro: document.getElementById("screen-intro"),
  trial: document.getElementById("screen-trial"),
  end: document.getElementById("screen-end"),
};

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[name].classList.add("active");
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------------------------------------------------------------------
// Intro screen
// ---------------------------------------------------------------------------
// Show/hide the "please specify" box for health condition
document.querySelectorAll('input[name="health"]').forEach(radio => {
  radio.addEventListener("change", () => {
    document.getElementById("health-other-text").classList.toggle(
      "hidden",
      document.querySelector('input[name="health"]:checked').value !== "Other"
    );
  });
});

// Show/hide the "please specify" box for substance use
document.querySelectorAll('input[name="substance"]').forEach(radio => {
  radio.addEventListener("change", () => {
    document.getElementById("substance-detail-text").classList.toggle(
      "hidden",
      document.querySelector('input[name="substance"]:checked').value !== "Yes"
    );
  });
});

function getRadioValue(name) {
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : "";
}

document.getElementById("btn-start").addEventListener("click", async () => {
  const firstName = document.getElementById("participant-first-name").value.trim();
  const lastName = document.getElementById("participant-last-name").value.trim();
  const gender = getRadioValue("gender");
  const age = document.getElementById("participant-age").value.trim();
  const health = getRadioValue("health");
  const healthOther = document.getElementById("health-other-text").value.trim();
  const substanceUse = getRadioValue("substance");
  const substanceDetail = document.getElementById("substance-detail-text").value.trim();

  if (!firstName || !lastName) {
    alert("Please enter both first and last name.");
    return;
  }
  if (!gender) {
    alert("Please select a gender.");
    return;
  }
  if (!age || Number(age) <= 0) {
    alert("Please enter a valid age.");
    return;
  }
  if (!health) {
    alert("Please select an overall health condition.");
    return;
  }
  if (health === "Other" && !healthOther) {
    alert("Please specify your health condition.");
    return;
  }
  if (!substanceUse) {
    alert("Please answer the caffeine/tobacco/nicotine/alcohol question.");
    return;
  }
  if (substanceUse === "Yes" && !substanceDetail) {
    alert("Please specify what you consumed.");
    return;
  }

  participant = `${firstName} ${lastName}`;
  participantInfo = {
    first_name: firstName,
    last_name: lastName,
    gender,
    age,
    health_condition: health === "Other" ? healthOther : health,
    substance_use_within_1hr: substanceUse,
    substance_use_detail: substanceUse === "Yes" ? substanceDetail : "",
  };
  fullscreenEnabled = document.getElementById("fullscreen-toggle").checked;

  if (fullscreenEnabled) enterFullscreen(); // still within the click's user-gesture window

  const res = await fetch("/api/init");
  const data = await res.json();

  if (!data.video_folder_found || data.main.length === 0) {
    const warn = document.getElementById("init-warning");
    warn.textContent = "Could not find videos. Check VIDEO_FOLDER in app.py.";
    warn.classList.remove("hidden");
    return;
  }

  const mainOrder = shuffle(data.main);

  // Balance baseline exposure: repeat each baseline video to match trial count, then shuffle.
  const repeats = Math.ceil(mainOrder.length / data.baseline.length);
  let baselinePool = [];
  for (let i = 0; i < repeats; i++) baselinePool = baselinePool.concat(data.baseline);
  baselinePool = shuffle(baselinePool).slice(0, mainOrder.length);

  trials = mainOrder.map((main, i) => ({ main, baseline: baselinePool[i] }));

  document.getElementById("trial-total").textContent = trials.length;
  trialIndex = 0;
  responses = [];
  showScreen("trial");
  runTrial();
});

// ---------------------------------------------------------------------------
// Trial flow: baseline video -> main video -> rating form
// ---------------------------------------------------------------------------
const player = document.getElementById("video-player");
const ratingPanel = document.getElementById("rating-panel");

function runTrial() {
  document.getElementById("trial-current").textContent = trialIndex + 1;
  ratingPanel.classList.add("hidden");
  player.classList.remove("hidden");
  currentRatings = {};
  trialStartTime = new Date().toISOString();

  if (fullscreenEnabled) enterFullscreen();

  const trial = trials[trialIndex];
  playVideo(videoUrl(trial.baseline), true, () => {
    playVideo(videoUrl(trial.main), false, () => {
      showRatingForm();
    });
  });
}

function videoUrl(relPath) {
  // relPath looks like "baseline/xxx.mp4" -- encode each segment, keep the slash
  return "/videos/" + relPath.split("/").map(encodeURIComponent).join("/");
}

function enterFullscreen() {
  const el = document.documentElement; // fullscreen the whole page so this
                                        // works even before the trial screen
                                        // is visible (e.g. on the Start click)
  if (document.fullscreenElement) return; // already fullscreen
  const request = el.requestFullscreen || el.webkitRequestFullscreen;
  if (request) {
    request.call(el).catch(() => {
      /* fullscreen might be blocked -- the large inline video size below
         is the fallback */
    });
  }
}

function exitFullscreen() {
  if (document.fullscreenElement) {
    (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  }
}

function playVideo(src, muted, onEnded) {
  player.src = src;
  player.controls = false;
  player.muted = muted;
  player.onended = onEnded;
  player.play().catch(() => {
    // autoplay might be blocked; show a play button fallback
    player.controls = true;
  });
}

// ---------------------------------------------------------------------------
// Rating form
// ---------------------------------------------------------------------------
function showRatingForm() {
  exitFullscreen();
  player.classList.add("hidden");
  ratingPanel.classList.remove("hidden");
  document.getElementById("emotion-description").textContent = EMOTION_QUESTION_DESCRIPTION;
  buildEmotionOptions();
  buildSliders();
  updateNextButton();
}

function buildEmotionOptions() {
  const container = document.getElementById("emotion-options");
  container.innerHTML = "";
  currentRatings.emotion_label = ["neutral"]; // default: neutral unless changed

  EMOTIONS.forEach(emotion => {
    const btn = document.createElement("button");
    btn.className = "emotion-btn";
    btn.textContent = emotion;
    if (emotion === "neutral") btn.classList.add("selected");
    btn.addEventListener("click", () => toggleEmotion(emotion));
    container.appendChild(btn);
  });
}

function toggleEmotion(emotion) {
  let selected = new Set(currentRatings.emotion_label);

  if (emotion === "neutral") {
    // Choosing "neutral" clears everything else -- it's mutually exclusive.
    selected = new Set(["neutral"]);
  } else {
    selected.delete("neutral"); // picking any real emotion cancels "neutral"
    if (selected.has(emotion)) {
      selected.delete(emotion);
    } else {
      selected.add(emotion);
    }
    if (selected.size === 0) {
      selected = new Set(["neutral"]); // nothing left selected -> fall back to neutral
    }
  }

  currentRatings.emotion_label = [...selected];
  [...document.getElementById("emotion-options").children].forEach(btn => {
    btn.classList.toggle("selected", currentRatings.emotion_label.includes(btn.textContent));
  });
  updateNextButton();
}

function buildSliders() {
  const container = document.getElementById("sliders-container");
  container.innerHTML = "";

  // Reference figure shown once, before the valence/arousal/dominance group
  // (the first three entries in SCALES).

  SCALES.forEach(scale => {
    const row = document.createElement("div");
    row.className = "slider-row";

    const label = document.createElement("div");
    label.className = "rating-label";
    label.textContent = scale.label;
    row.appendChild(label);

    if (scale.description) {
      const desc = document.createElement("p");
      desc.className = "slider-description";
      desc.innerHTML = scale.description; // allows simple tags like <strong> in description text
      row.appendChild(desc);
    }

    const guide = document.createElement("div");
    guide.className = "slider-guide";
    scale.icons.forEach(icon => {
      const span = document.createElement("span");
      span.innerHTML = icon;
      guide.appendChild(span);
    });
    row.appendChild(guide);

    const anchors = document.createElement("div");
    anchors.className = "slider-anchors";
    anchors.innerHTML = scale.anchors.map(a => `<span>${a}</span>`).join("");
    row.appendChild(anchors);

    const defaultValue = Math.round((scale.min + scale.max) / 2); // midpoint = "neutral"
    currentRatings[scale.key] = defaultValue;

    const slider = document.createElement("input");
    slider.type = "range";
    slider.min = scale.min;
    slider.max = scale.max;
    slider.step = 1;
    slider.value = defaultValue;

    const valueLabel = document.createElement("div");
    valueLabel.className = "slider-value";
    valueLabel.textContent = `Selected: ${defaultValue} (default/neutral)`;

    slider.addEventListener("input", () => {
      currentRatings[scale.key] = Number(slider.value);
      valueLabel.textContent = `Selected: ${slider.value}`;
      updateNextButton();
    });

    row.appendChild(slider);
    row.appendChild(valueLabel);
    container.appendChild(row);
  });
}

function updateNextButton() {
  // Every rating already has a default value (neutral / midpoint), so the
  // participant can always proceed -- this just keeps the button state
  // consistent in case future validation is added.
  document.getElementById("btn-next").disabled = false;
}

document.getElementById("btn-next").addEventListener("click", () => {
  const trial = trials[trialIndex];
  responses.push({
    trial_number: trialIndex + 1,
    baseline_video: trial.baseline,
    main_video: trial.main,
    emotion_label: currentRatings.emotion_label.join(";"),
    arousal: currentRatings.arousal,
    valence: currentRatings.valence,
    dominance: currentRatings.dominance,
    predictability: currentRatings.predictability,
    familiarity: currentRatings.familiarity,
    trial_start_time: trialStartTime,
    trial_end_time: new Date().toISOString(),
  });

  trialIndex++;
  if (trialIndex < trials.length) {
    runTrial();
  } else {
    finishExperiment();
  }
});

document.getElementById("btn-quit").addEventListener("click", async () => {
  const confirmed = confirm(
    "Are you sure you want to quit the experiment? " +
    `Trials completed so far (${responses.length} of ${trials.length}) will be saved; ` +
    "the remaining trials will not be run."
  );
  if (!confirmed) return;
  player.pause();
  player.onended = null;
  exitFullscreen();
  await finishExperiment(false);
});

// ---------------------------------------------------------------------------
// End screen: save results
// ---------------------------------------------------------------------------
async function finishExperiment(completed = true) {
  showScreen("end");
  const headingEl = document.getElementById("end-heading");
  const descEl = document.getElementById("end-desc");
  const statusEl = document.getElementById("save-status");

  if (completed) {
    headingEl.textContent = "Thank you!";
    descEl.textContent = "You've completed all 18 trials. Your responses have been saved.";
  } else {
    headingEl.textContent = "Experiment ended early";
    descEl.textContent = `You completed ${responses.length} of ${trials.length} trials before quitting. Those responses have been saved.`;
  }

  try {
    const res = await fetch("/api/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ participant, participantInfo, responses, completed }),
    });
    const data = await res.json();
    statusEl.textContent = data.status === "ok" ? `Saved to data/${data.file}` : "There was a problem saving your data.";
  } catch (e) {
    statusEl.textContent = "Could not reach the server to save your data.";
  }
}
