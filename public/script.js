// const ws = new WebSocket("ws://192.168.1.1:3000");
const ws = new WebSocket("wss://flood-barrier-server.onrender.com");

let deployToggle = document.getElementById("deployToggle");
let barrierStatus = document.getElementById("barrierStatus");
let waterLevel = document.getElementById("waterLevel");

let autoDeployToggle = document.getElementById("autoDeployToggle");
let sensorStatus = document.getElementById("sensorStatus");

let ground = 8; // default flood level in cm

function updateBarrierUI(status) {
 
  deployToggle.checked = status;
  
  if (status) {
    barrierStatus.classList.remove("red-text");
    barrierStatus.classList.add("green-text");
    barrierStatus.textContent = "Deployed";
  } else {
    barrierStatus.classList.remove("green-text");
    barrierStatus.classList.add("red-text");
    barrierStatus.textContent = "Closed";
  }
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

function initialState() {
  ws.send(JSON.stringify({ action: "init", from: "web" }));
}

// Did not have time to implement custom flood level setting from the UI
// function setLevel(level) {
//   ws.send(JSON.stringify({ action: "level", value: level, from: "web" }));
// }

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
    sensorStatus.classList.remove("red-text");
    sensorStatus.classList.add("green-text");
    sensor(true);
  } else {
    sensorStatus.textContent = "Inactive";
    sensorStatus.classList.remove("green-text");
    sensorStatus.classList.add("red-text");
    sensor(false);
    waterLevel.textContent = "--";
  }
});

// document
//   .getElementById("setLevelButton")
//   .addEventListener("click", function () {
//     const level = document.getElementById("levelInput").value;
//     setLevel(level);
//   });

ws.onopen = () => {
  console.log("Connected to server");
  initialState();
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === "status") {
    updateBarrierUI(data.barrier);
    console.log("Updated barrier status from server");
  } else if (data.type === "water_level") {
    updateWaterUI(data.distance);
  } else if (data.type === "init") {
    updateBarrierUI(data.barrier);
    autoDeployToggle.checked = data.sensor;
    data.sensor
      ? ((sensorStatus.textContent = "Active"),
        sensorStatus.classList.remove("red-text"),
        sensorStatus.classList.add("green-text"))
      : ((sensorStatus.textContent = "Inactive"),
        sensorStatus.classList.remove("green-text"),
        sensorStatus.classList.add("red-text"));
  }
};
