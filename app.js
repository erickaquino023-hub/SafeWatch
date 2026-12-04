const $ = id => document.getElementById(id);
let baseUrl = "";
let pollTimer = null;
let alerts = [];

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
    li.textContent = `${new Date(item.time).toLocaleString()} — ${item.message}`;
    list.appendChild(li);
  });
}
function addAlert(message) {
  alerts.push({time: Date.now(), message});
  renderHistory();
  $("alertStatus").textContent = message;
}
async function pollDevice() {
  try {
    const response = await fetch(`${baseUrl}/api/status`, {cache:"no-store"});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    $("xValue").textContent = Number(data.x).toFixed(2);
    $("yValue").textContent = Number(data.y).toFixed(2);
    $("zValue").textContent = Number(data.z).toFixed(2);
    setConnection(true, "Receiving readings from your ESP32.");
    if (data.alert === true && !window.lastAlertState) addAlert(data.alertMessage || "Possible sudden movement detected");
    window.lastAlertState = Boolean(data.alert);
  } catch (error) {
    setConnection(false, "Couldn't reach the ESP32. Check Wi-Fi and the address, then try again.");
  }
}
$("connectForm").addEventListener("submit", event => {
  event.preventDefault();
  baseUrl = $("deviceUrl").value.trim().replace(/\/+$/, "");
  if (pollTimer) clearInterval(pollTimer);
  pollDevice();
  pollTimer = setInterval(pollDevice, 1000);
});
$("clearAlerts").addEventListener("click", () => { alerts = []; renderHistory(); $("alertStatus").textContent = "No new alerts reported."; });
$("saveContact").addEventListener("click", () => {
  localStorage.setItem("safewatchContactName", $("contactName").value);
  localStorage.setItem("safewatchContactPhone", $("contactPhone").value);
  $("contactMessage").textContent = "Saved on this device.";
});
$("contactName").value = localStorage.getItem("safewatchContactName") || "";
$("contactPhone").value = localStorage.getItem("safewatchContactPhone") || "";
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(()=>{}));
renderHistory();