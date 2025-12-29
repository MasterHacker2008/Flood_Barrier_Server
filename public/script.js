const ws = new WebSocket("ws://192.168.1.22:3000");

let deployToggle = document.getElementById("deployToggle");
let barrierStatus = document.getElementById("barrierStatus");
let waterLevel = document.getElementById("waterLevel");

let autoDeployToggle = document.getElementById("autoDeployToggle");
let sensorStatus = document.getElementById("sensorStatus");

let ground = 8; // default flood level in cm

function updateBarrierUI(status) {
  let statusText = status ? "Deployed" : "Closed";
  deployToggle.checked = status;
  barrierStatus.textContent = statusText;
}

function updateWaterUI(distance) {
  waterLevel.textContent = Math.abs(ground - distance) + " cm";
}

function deployBarrier() {
  ws.send(JSON.stringify({ action: "deploy", from: "web" }));
}

function closeBarrier() {
  ws.send(JSON.stringify({ action: "retract", from: "web" }));
}

// function barrierState() {
//   ws.send(JSON.stringify({ action: "barrierStatus", from: "web" }));
// }

function setLevel(level) {
  ws.send(JSON.stringify({ action: "level", value: level, from: "web" }));
}

function sensor(status) {
  ws.send(
    JSON.stringify({ action: "sensorStatus", value: status, from: "web" })
  );
}



deployToggle.addEventListener("change", function () {
  if (this.checked) {
    deployBarrier();
  } else {
    closeBarrier();
  }
});

autoDeployToggle.addEventListener("change", function () {
  if (this.checked) {
    sensorStatus.textContent = "Active";
    sensor(true);
  } else {
    sensorStatus.textContent = "Inactive";
    sensor(false);
    waterLevel.textContent = "--";
  }
});

document
  .getElementById("setLevelButton")
  .addEventListener("click", function () {
    const level = document.getElementById("levelInput").value;
    setLevel(level);
  });

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === "status") {
    updateBarrierUI(data.barrier);
    console.log("Updated barrier status from server");
  } else if (data.type === "water_level") {
    updateWaterUI(data.distance);
  }
};
