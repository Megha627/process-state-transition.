
// ==========================================
// PROCESS STATE TRANSITION SIMULATOR
// Operating Systems Principles and Programming
// ==========================================

// Store all processes
let processes = [];

// Store transition history
let history = [];

// Selected process
let selectedProcessId = null;

// Automatic simulation timer
let autoTimer = null;

// Simulation step counter
let stepCount = 0;


// ==========================================
// GET HTML ELEMENTS
// ==========================================

const processNameInput = document.getElementById("processName");
const addProcessBtn = document.getElementById("addProcessBtn");
const processList = document.getElementById("processList");

const totalProcesses = document.getElementById("totalProcesses");
const readyCount = document.getElementById("readyCount");
const runningCount = document.getElementById("runningCount");
const waitingCount = document.getElementById("waitingCount");
const terminatedCount = document.getElementById("terminatedCount");

const selectedProcessDisplay =
    document.getElementById("selectedProcess");

const currentStateDisplay =
    document.getElementById("currentState");

const explanation = document.getElementById("explanation");
const simulationStatus =
    document.getElementById("simulationStatus");

const historyTable =
    document.getElementById("historyTable");


// ==========================================
// PROCESS CREATION
// ==========================================

function addProcess() {

    const name = processNameInput.value.trim().toUpperCase();

    if (name === "") {
        alert("Please enter a process name.");
        return;
    }

    const alreadyExists = processes.some(
        process => process.id === name
    );

    if (alreadyExists) {
        alert("This process already exists!");
        return;
    }

    const process = {
        id: name,
        state: "NEW",
        hasWaited: false
    };

    processes.push(process);

    processNameInput.value = "";

    selectProcess(name);

    updateAll();

    simulationStatus.textContent =
        name + " has been created successfully in NEW state.";

    showExplanation(
        name + " is created. The process enters the NEW state. " +
        "It must be admitted by the operating system before " +
        "it can enter the READY state."
    );
}


// ==========================================
// SELECT PROCESS
// ==========================================

function selectProcess(id) {

    selectedProcessId = id;

    const process = getSelectedProcess();

    if (!process) return;

    selectedProcessDisplay.textContent = process.id;

    currentStateDisplay.textContent =
        "Current State: " + process.state;

    updateAll();
}


// ==========================================
// GET SELECTED PROCESS
// ==========================================

function getSelectedProcess() {

    return processes.find(
        process => process.id === selectedProcessId
    );
}


// ==========================================
// PROCESS STATE TRANSITION
// ==========================================

function changeState(newState, reason) {

    const process = getSelectedProcess();

    if (!process) {
        alert("Please create and select a process first.");
        return false;
    }

    const oldState = process.state;

    // Valid transitions
    const validTransitions = {
        NEW: ["READY"],

        READY: ["RUNNING"],

        RUNNING: [
            "READY",
            "WAITING",
            "TERMINATED"
        ],

        WAITING: ["READY"],

        TERMINATED: []
    };

    // Check whether transition is valid
    if (!validTransitions[oldState].includes(newState)) {

        simulationStatus.textContent =
            "Invalid transition: " + oldState +
            " cannot move directly to " + newState + ".";

        showExplanation(
            "Invalid transition! A process cannot move from " +
            oldState + " directly to " + newState +
            ". Please follow the valid process state transitions."
        );

        return false;
    }

    // Change process state
    process.state = newState;

    // Record whether process has experienced I/O waiting
    if (oldState === "RUNNING" && newState === "WAITING") {
        process.hasWaited = true;
    }

    // Increase step counter
    stepCount++;

    // Add transition to history
    history.push({
        step: stepCount,
        process: process.id,
        previous: oldState,
        current: newState,
        reason: reason
    });

    // Update explanation
    showExplanation(
        process.id + " moved from " + oldState +
        " to " + newState + ". " + getTransitionExplanation(
            oldState,
            newState
        )
    );

    simulationStatus.textContent =
        process.id + " successfully moved from " +
        oldState + " to " + newState + ".";

    updateAll();

    return true;
}


// ==========================================
// TRANSITION EXPLANATIONS
// ==========================================

function getTransitionExplanation(oldState, newState) {

    if (oldState === "NEW" && newState === "READY") {
        return "The operating system admits the newly created " +
        "process into the ready queue.";
    }

    if (oldState === "READY" && newState === "RUNNING") {
        return "The CPU scheduler selects this process and " +
        "allocates the CPU to it.";
    }

    if (oldState === "RUNNING" && newState === "READY") {
        return "The running process is interrupted or its " +
        "time slice expires, so it returns to the ready queue.";
    }

    if (oldState === "RUNNING" && newState === "WAITING") {
        return "The process requests an I/O operation or waits " +
        "for an event. It leaves the CPU.";
    }

    if (oldState === "WAITING" && newState === "READY") {
        return "The I/O operation or required event is completed. " +
        "The process returns to the ready queue.";
    }

    if (oldState === "RUNNING" && newState === "TERMINATED") {
        return "The process completes its execution and is " +
        "removed from the active process queue.";
    }

    return "The process state has been updated.";
}


// ==========================================
// SHOW EXPLANATION
// ==========================================

function showExplanation(message) {

    explanation.textContent = message;
}


// ==========================================
// UPDATE EVERYTHING
// ==========================================

function updateAll() {

    updateProcessList();

    updateStatistics();

    updateDiagram();

    updateHistory();

    updateControls();

    updateSelectedProcess();
}


// ==========================================
// UPDATE PROCESS LIST
// ==========================================

function updateProcessList() {

    processList.innerHTML = "";

    if (processes.length === 0) {

        processList.innerHTML =
            '<p class="empty-message">' +
            'No processes created yet.</p>';

        return;
    }

    processes.forEach(process => {

        const chip = document.createElement("button");

        chip.className = "process-chip";

        if (process.id === selectedProcessId) {
            chip.classList.add("active");
        }

        chip.innerHTML =
            process.id +
            "<span>" + process.state + "</span>";

        chip.addEventListener("click", function() {
            selectProcess(process.id);
        });

        processList.appendChild(chip);
    });
}


// ==========================================
// UPDATE STATISTICS
// ==========================================

function updateStatistics() {

    totalProcesses.textContent = processes.length;

    readyCount.textContent =
        processes.filter(p => p.state === "READY").length;

    runningCount.textContent =
        processes.filter(p => p.state === "RUNNING").length;

    waitingCount.textContent =
        processes.filter(p => p.state === "WAITING").length;

    terminatedCount.textContent =
        processes.filter(p => p.state === "TERMINATED").length;
}


// ==========================================
// UPDATE STATE DIAGRAM
// ==========================================

function updateDiagram() {

    const states = [
        "NEW",
        "READY",
        "RUNNING",
        "WAITING",
        "TERMINATED"
    ];

    states.forEach(state => {

        const count = processes.filter(
            p => p.state === state
        ).length;

        document.getElementById(
            "count-" + state
        ).textContent = count;

        const box = document.getElementById(
            "state-" + state
        );

        box.classList.remove("active-state");

        // Highlight the currently selected process state
        const selected = getSelectedProcess();

        if (selected && selected.state === state) {
            box.classList.add("active-state");
        }
    });
}


// ==========================================
// UPDATE SELECTED PROCESS
// ==========================================

function updateSelectedProcess() {

    const process = getSelectedProcess();

    if (!process) {

        selectedProcessDisplay.textContent = "None";

        currentStateDisplay.textContent =
            "No process selected";

        return;
    }

    selectedProcessDisplay.textContent = process.id;

    currentStateDisplay.textContent =
        "Current State: " + process.state;
}


// ==========================================
// ENABLE AND DISABLE BUTTONS
// ==========================================

function updateControls() {

    const process = getSelectedProcess();

    const state = process ? process.state : "";

    document.getElementById("admitBtn").disabled =
        state !== "NEW";

    document.getElementById("dispatchBtn").disabled =
        state !== "READY";

    document.getElementById("interruptBtn").disabled =
        state !== "RUNNING";

    document.getElementById("ioRequestBtn").disabled =
        state !== "RUNNING";

    document.getElementById("ioCompleteBtn").disabled =
        state !== "WAITING";

    document.getElementById("exitBtn").disabled =
        state !== "RUNNING";
}


// ==========================================
// UPDATE HISTORY TABLE
// ==========================================

function updateHistory() {

    historyTable.innerHTML = "";

    if (history.length === 0) {

        historyTable.innerHTML =
            '<tr><td colspan="5" class="empty-message">' +
            'No transitions recorded yet.</td></tr>';

        return;
    }

    history.forEach(item => {

        const row = document.createElement("tr");

        const values = [
            item.step,
            item.process,
            item.previous,
            item.current,
            item.reason
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        historyTable.appendChild(row);
    });
}


// ==========================================
// MANUAL TRANSITION BUTTONS
// ==========================================

document.getElementById("admitBtn").onclick = function() {

    changeState(
        "READY",
        "Admitted by OS"
    );

};

document.getElementById("dispatchBtn").onclick = function() {

    changeState(
        "RUNNING",
        "CPU Dispatch"
    );

};

document.getElementById("interruptBtn").onclick = function() {

    changeState(
        "READY",
        "CPU Interrupt / Time Slice Expired"
    );

};

document.getElementById("ioRequestBtn").onclick = function() {

    changeState(
        "WAITING",
        "I/O Request"
    );

};

document.getElementById("ioCompleteBtn").onclick = function() {

    changeState(
        "READY",
        "I/O Operation Completed"
    );

};

document.getElementById("exitBtn").onclick = function() {

    changeState(
        "TERMINATED",
        "Process Execution Completed"
    );

};


// ==========================================
// AUTOMATIC SIMULATION
// ==========================================

function automaticStep() {

    const process = getSelectedProcess();

    if (!process) {
        stopAuto();
        simulationStatus.textContent =
            "Please select a process.";
        return;
    }

    let success = false;

    switch (process.state) {

        case "NEW":

            success = changeState(
                "READY",
                "Automatic Admission"
            );

            break;

        case "READY":

            success = changeState(
                "RUNNING",
                "Automatic CPU Dispatch"
            );

            break;

        case "RUNNING":

            if (process.hasWaited) {

                success = changeState(
                    "TERMINATED",
                    "Automatic Process Completion"
                );

            } else {

                success = changeState(
                    "WAITING",
                    "Automatic I/O Request"
                );

            }

            break;

        case "WAITING":

            success = changeState(
                "READY",
                "Automatic I/O Completion"
            );

            break;

        case "TERMINATED":

            stopAuto();

            simulationStatus.textContent =
                "Simulation completed! " +
                process.id + " has terminated.";

            return;
    }

    if (!success) {
        stopAuto();
    }
}


// ==========================================
// START AUTOMATIC SIMULATION
// ==========================================

function startAuto() {

    const process = getSelectedProcess();

    if (!process) {

        alert("Please create and select a process first.");

        return;
    }

    if (process.state === "TERMINATED") {

        alert("This process has already terminated.");

        return;
    }

    if (autoTimer !== null) return;

    document.getElementById("autoBtn").disabled = true;

    document.getElementById("pauseBtn").disabled = false;

    simulationStatus.textContent =
        "Automatic simulation is running...";

    // Perform one transition immediately
    automaticStep();

    if (getSelectedProcess()?.state === "TERMINATED") {
        stopAuto();
        return;
    }

    autoTimer = setInterval(function() {

        automaticStep();

        const current = getSelectedProcess();

        if (!current || current.state === "TERMINATED") {
            stopAuto();
        }

    }, 1500);
}


// ==========================================
// PAUSE / STOP AUTOMATIC SIMULATION
// ==========================================

function stopAuto() {

    if (autoTimer !== null) {

        clearInterval(autoTimer);

        autoTimer = null;
    }

    document.getElementById("autoBtn").disabled = false;

    document.getElementById("pauseBtn").disabled = true;
}


// ==========================================
// RESET SIMULATION
// ==========================================

function resetSimulation() {

    stopAuto();

    processes.forEach(process => {

        process.state = "NEW";

        process.hasWaited = false;

    });

    history = [];

    stepCount = 0;

    showExplanation(
        "Simulation has been reset. All processes are now in NEW state."
    );

    simulationStatus.textContent =
        "Simulation reset successfully.";

    updateAll();
}


// ==========================================
// CLEAR HISTORY
// ==========================================

function clearHistory() {

    history = [];

    stepCount = 0;

    updateHistory();

    simulationStatus.textContent =
        "Transition history cleared.";
}


// ==========================================
// BUTTON EVENT LISTENERS
// ==========================================

addProcessBtn.addEventListener("click", addProcess);

processNameInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        addProcess();
    }

});

document.getElementById("autoBtn").addEventListener(
    "click",
    startAuto
);

document.getElementById("pauseBtn").addEventListener(
    "click",
    stopAuto
);

document.getElementById("resetBtn").addEventListener(
    "click",
    resetSimulation
);

document.getElementById("clearHistoryBtn").addEventListener(
    "click",
    clearHistory
);


// ==========================================
// INITIALIZE WEBSITE
// ==========================================

updateAll();

showExplanation(
    "Welcome! Create your first process to start learning " +
    "about process state transitions."
);

console.log("Process State Transition Simulator Loaded Successfully!");
