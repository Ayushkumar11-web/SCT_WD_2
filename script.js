let startTime = 0;
let elapsed = 0;
let running = false;
let timerInterval;

// LOAD SAVED LAPS
window.onload = () => {
    loadLaps();
    updateDisplay();
};

// ---------- DISPLAY TIME ----------
function updateDisplay() {
    let t = elapsed;

    let h = Math.floor(t / 3600000);
    t %= 3600000;

    let m = Math.floor(t / 60000);
    t %= 60000;

    let s = Math.floor(t / 1000);
    let ms = t % 1000;

    document.getElementById("display").innerHTML =
        `${pad(h)}:${pad(m)}:${pad(s)}.${padMs(ms)}`;
}

function pad(n) { return n < 10 ? "0" + n : n; }
function padMs(n) { return n.toString().padStart(3, "0").substring(0, 2); }

// ---------- START ----------
function startStopwatch() {
    if (!running) {
        running = true;
        startTime = Date.now() - elapsed;
        timerInterval = setInterval(() => {
            elapsed = Date.now() - startTime;
            updateDisplay();
        }, 10);
    }
}

// ---------- PAUSE ----------
function pauseStopwatch() {
    running = false;
    clearInterval(timerInterval);
}

// ---------- RESET ----------
function resetStopwatch() {
    running = false;
    clearInterval(timerInterval);
    elapsed = 0;
    updateDisplay();
    document.getElementById("laps").innerHTML = "";
    localStorage.removeItem("laps");
}

// ---------- LAP ----------
function lapTime() {
    if (running) {
        let lap = document.getElementById("display").innerHTML;

        let li = document.createElement("li");
        li.textContent = lap;

        document.getElementById("laps").appendChild(li);
        document.getElementById("lapSound").play();

        saveLap(lap);
    }
}

// ---------- LOCAL STORAGE ----------
function saveLap(lap) {
    let laps = JSON.parse(localStorage.getItem("laps")) || [];
    laps.push(lap);
    localStorage.setItem("laps", JSON.stringify(laps));
}

function loadLaps() {
    let laps = JSON.parse(localStorage.getItem("laps")) || [];
    let lapList = document.getElementById("laps");

    laps.forEach(l => {
        let li = document.createElement("li");
        li.textContent = l;
        lapList.appendChild(li);
    });
}

// ---------- COUNTDOWN TIMER ----------
function startTimer() {
    let mins = parseInt(document.getElementById("timerMinutes").value || 0);
    let secs = parseInt(document.getElementById("timerSeconds").value || 0);

    let total = (mins * 60 + secs) * 1000;

    if (total <= 0) {
        alert("Enter valid time!");
        return;
    }

    elapsed = total;
    updateDisplay();

    running = true;

    timerInterval = setInterval(() => {
        elapsed -= 10;
        updateDisplay();

        if (elapsed <= 0) {
            clearInterval(timerInterval);
            document.getElementById("alarmSound").play();
            alert("⏳ Timer Finished!");
        }

    }, 10);
}

// ---------- EXPORT PDF ----------
function exportPDF() {
    let laps = JSON.parse(localStorage.getItem("laps")) || [];

    if (laps.length === 0) {
        alert("No laps to export!");
        return;
    }

    let text = "Lap Times:\n\n";
    laps.forEach((l, i) => text += `Lap ${i + 1}: ${l}\n`);

    let blob = new Blob([text], { type: "application/pdf" });
    let url = URL.createObjectURL(blob);

    let a = document.createElement("a");
    a.href = url;
    a.download = "lap_times.pdf";
    a.click();
}

// ---------- DARK MODE ----------
document.getElementById("themeToggle").onclick = () => {
    document.body.classList.toggle("dark-mode");
};
// ------------------ VOICE COMMANDS ------------------

// Make sure browser supports speech recognition
window.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

function startVoiceCommand() {
    if (!window.SpeechRecognition) {
        alert("Your browser does not support voice recognition!");
        return;
    }

    let recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.start();
    alert("🎤 Listening... Speak a command like Start, Stop, Reset, Lap");

    recognition.onresult = function(event) {
        let command = event.results[0][0].transcript.toLowerCase();
        console.log("Voice Command:", command);

        if (command.includes("start")) {
            startStopwatch();
        }
        else if (command.includes("stop") || command.includes("pause")) {
            pauseStopwatch();
        }
        else if (command.includes("reset")) {
            resetStopwatch();
        }
        else if (command.includes("lap")) {
            lapTime();
        }
        else if (command.includes("start timer")) {
            startTimer();
        }
        else if (command.includes("dark mode")) {
            document.body.classList.add("dark-mode");
        }
        else if (command.includes("light mode")) {
            document.body.classList.remove("dark-mode");
        }
        else {
            alert("Unrecognized command: " + command);
        }
    };

    recognition.onerror = function(event) {
        alert("Voice Error: " + event.error);
    };
}
