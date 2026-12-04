
const $ = id => document.getElementById(id);

let baseUrl = "";
let pollTimer = null;
let alerts = [];

let audioContext = null;
let alarmOscillator = null;
let alarmGain = null;
let alarmTimer = null;
let soundEnabled = false;
let alertActive = false;

function setConnection(online, message) {
  $("status").textContent = online ? "Connected" : "Not connected";
  $("status").className = "pill " + (online ? "online" : "offline");
  $("connectionMessage").textContent = message;
}

function renderHistory() {
  const list = $("history");
  list.innerHTML = "";

  if (!alerts.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No alerts recorded in this session.";
    list.appendChild(li);
    return;
  }

  alerts.slice().reverse().forEach(item => {
    const li = document.createElement("li");
    li.textContent =
      `${new Date(item.time).toLocaleString()} — ${item.message}`;
    list.appendChild(li);
  });
}

function addAlert(message) {
  alerts.push({time: Date.now(), message});
  renderHistory();

  $("alertStatus").textContent = message;
  $("emergencyCard").classList.add("emergency-active");
}

function startAlarm() {
  if (!soundEnabled || !audioContext || alarmTimer) return;

  alarmOscillator = audioContext.createOscillator();
  alarmGain = audioContext.createGain();

  alarmOscillator.type = "square";
  alarmOscillator.frequency.value = 750;

  alarmGain.gain.value = 0.12;

  alarmOscillator.connect(alarmGain);
  alarmGain.connect(audioContext.destination);

  alarmOscillator.start();

  let highTone = false;

  alarmTimer = setInterval(() => {
    highTone = !highTone;
    alarmOscillator.frequency.setTargetAtTime(
      highTone ? 1100 : 750,
      audioContext.currentTime,
      0.04
    );
  }, 450);

  $("soundMessage").textContent = "🚨 Emergency alarm is playing!";
}

function stopAlarm() {
  if (alarmTimer) {
    clearInterval(alarmTimer);
    alarmTimer = null;
  }

  if (alarmOscillator) {
    try {
      alarmOscillator.stop();
      alarmOscillator.disconnect();
    } catch (error) {}

    alarmOscillator = null;
  }

  if (alarmGain) {
    alarmGain.disconnect();
    alarmGain = null;
  }

  $("soundMessage").textContent = alertActive
    ? "Alarm stopped. Alert is still active."
    : "Emergency sound is ready.";
}

$("enableSound").addEventListener("click", async () => {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    $("soundMessage").textContent =
      "Audio is not supported in this browser.";
    return;
  }

  try {
    if (!audioContext) {
      audioContext = new AudioContextClass();
    }

    await audioContext.resume();

    soundEnabled = true;
    $("soundMessage").textContent =
      "Emergency sound enabled!";

    $("enableSound").textContent = "Sound enabled";

    if (alertActive) {
      startAlarm();
    }
  } catch (error) {
    $("soundMessage").textContent =
      "Couldn't enable sound. Please try again.";
  }
});

$("stopAlarm").addEventListener("click", stopAlarm);

async function pollDevice() {
  try {
    const response = await fetch(
      `${baseUrl}/api/status`,
      {cache: "no-store"}
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    $("xValue").textContent = Number(data.x).toFixed(2);
    $("yValue").textContent = Number(data.y).toFixed(2);
    $("zValue").textContent = Number(data.z).toFixed(2);

    setConnection(true, "Receiving readings from your ESP32.");

    if (data.alert === true && !window.lastAlertState) {
      alertActive = true;

      addAlert(
        data.alertMessage ||
        "Possible sudden movement detected"
      );

      startAlarm();

      if (!soundEnabled) {
        $("soundMessage").textContent =
          "Emergency detected! Tap Enable emergency sound.";
      }
    }

    if (data.alert !== true) {
      alertActive = false;
      $("emergencyCard").classList.remove("emergency-active");
    }

    window.lastAlertState = Boolean(data.alert);

  } catch (error) {
    setConnection(
      false,
      "Couldn't reach the ESP32. Check Wi-Fi and the address, then try again."
    );
  }
}

$("connectForm").addEventListener("submit", event => {
  event.preventDefault();

  baseUrl = $("deviceUrl").value.trim().replace(/\/+$/, "");

  if (pollTimer) {
    clearInterval(pollTimer);
  }

  pollDevice();
  pollTimer = setInterval(pollDevice, 1000);
});

$("clearAlerts").addEventListener("click", () => {
  alerts = [];
  renderHistory();
  $("alertStatus").textContent = "No new alerts reported.";
});

$("saveContact").addEventListener("click", () => {
  localStorage.setItem(
    "safewatchContactName",
    $("contactName").value
  );

  localStorage.setItem(
    "safewatchContactPhone",
    $("contactPhone").value
  );

  $("contactMessage").textContent = "Saved on this device.";
});

$("contactName").value =
  localStorage.getItem("safewatchContactName") || "";

$("contactPhone").value =
  localStorage.getItem("safewatchContactPhone") || "";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch(() => {});
  });
}

renderHistory();
