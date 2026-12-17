
const questionBank = {

    iot: [
        { q: "What is IoT?", o: ["Internet of Things", "Input of Technology", "Internet of Technology", "Information of Things"], a: 0 },
        { q: "Which device is commonly used in IoT projects?", o: ["ESP32", "Printer", "Monitor", "Speaker"], a: 0 },
        { q: "What does MQTT stand for?", o: ["Message Queuing Telemetry Transport", "Modern Quick Transfer Technology", "Multiple Queue Transfer Tool", "Message Quality Testing Tool"], a: 0 },
        { q: "Which sensor measures temperature?", o: ["Temperature sensor", "LDR", "PIR", "Ultrasonic sensor"], a: 0 },
        { q: "What does GPIO mean?", o: ["General Purpose Input Output", "Global Program Input Output", "General Power Internal Output", "General Process Internet Option"], a: 0 },
        { q: "Which protocol is commonly used for web communication?", o: ["HTTP", "GPIO", "ADC", "UART"], a: 0 },
        { q: "Which board supports Wi-Fi and Bluetooth?", o: ["ESP32", "Basic LED", "Resistor", "Diode"], a: 0 },
        { q: "What is a sensor?", o: ["Detects physical conditions", "Stores files", "Displays images", "Prints documents"], a: 0 },
        { q: "What is cloud computing?", o: ["Using remote internet-based computing resources", "Using only a keyboard", "A type of sensor", "A programming loop"], a: 0 },
        { q: "Which component can detect nearby motion?", o: ["PIR sensor", "LED", "Resistor", "Capacitor"], a: 0 }
    ],

    javascript: [
        { q: "Which keyword declares a variable?", o: ["let", "print", "echo", "display"], a: 0 },
        { q: "Which symbol is used for comments?", o: ["//", "##", "<!--", "**"], a: 0 },
        { q: "Which method displays a message?", o: ["alert()", "show()", "printscreen()", "message()"], a: 0 },
        { q: "Which type represents true or false?", o: ["Boolean", "String", "Number", "Array"], a: 0 },
        { q: "Which method selects an HTML element by ID?", o: ["getElementById()", "getElement()", "selectID()", "findID()"], a: 0 },
        { q: "Which keyword declares a constant?", o: ["const", "varlet", "fixed", "static"], a: 0 },
        { q: "Which symbol is used for strict equality?", o: ["===", "=", "=>", "!="], a: 0 },
        { q: "Which method adds an item to an array?", o: ["push()", "popfirst()", "insertend()", "addlast()"], a: 0 },
        { q: "Which function converts JSON text to an object?", o: ["JSON.parse()", "JSON.read()", "JSON.object()", "JSON.convert()"], a: 0 },
        { q: "Which event occurs when a button is clicked?", o: ["click", "hover", "loadfile", "changeColor"], a: 0 }
    ],

    python: [
        { q: "Which function displays output?", o: ["print()", "echo()", "show()", "display()"], a: 0 },
        { q: "Which symbol starts a comment?", o: ["#", "//", "/*", "$"], a: 0 },
        { q: "Which data type stores text?", o: ["String", "Integer", "Boolean", "Float"], a: 0 },
        { q: "Which keyword defines a function?", o: ["def", "function", "func", "define"], a: 0 },
        { q: "Which loop repeats over a sequence?", o: ["for", "switch", "case", "select"], a: 0 },
        { q: "Which collection stores key-value pairs?", o: ["Dictionary", "List", "Tuple", "Set"], a: 0 },
        { q: "Which operator checks equality?", o: ["==", "=", "===", "=>"], a: 0 },
        { q: "Which keyword handles exceptions?", o: ["try", "check", "catcherror", "error"], a: 0 },
        { q: "Which function gives the length of a list?", o: ["len()", "size()", "countall()", "length()"], a: 0 },
        { q: "Which file extension is used for Python files?", o: [".py", ".js", ".html", ".css"], a: 0 }
    ],

    digital: [
        { q: "How many inputs does a NOT gate have?", o: ["One", "Two", "Three", "Four"], a: 0 },
        { q: "What is the output of an AND gate when both inputs are 1?", o: ["1", "0", "Undefined", "2"], a: 0 },
        { q: "Which gate is called an inverter?", o: ["NOT", "AND", "OR", "XOR"], a: 0 },
        { q: "How many bits does a flip-flop store?", o: ["1", "2", "4", "8"], a: 0 },
        { q: "Which number system uses base 2?", o: ["Binary", "Decimal", "Octal", "Hexadecimal"], a: 0 },
        { q: "What is the decimal value of binary 10?", o: ["2", "1", "3", "4"], a: 0 },
        { q: "Which gate gives 1 when inputs are different?", o: ["XOR", "AND", "NOR", "XNOR"], a: 0 },
        { q: "Which circuit selects one input from many?", o: ["Multiplexer", "Decoder", "Counter", "Adder"], a: 0 },
        { q: "Which circuit converts binary to one active output?", o: ["Decoder", "Encoder", "Register", "Counter"], a: 0 },
        { q: "Which circuit counts clock pulses?", o: ["Counter", "Comparator", "Multiplexer", "Inverter"], a: 0 }
    ]
};

let currentQuestions = [];
let currentIndex = 0;
let score = 0;
let answers = [];
let timeLeft = 600;
let timerInterval = null;
let currentSubject = "";

const selectionArea = document.getElementById("selectionArea");
const examArea = document.getElementById("examArea");
const resultArea = document.getElementById("resultArea");
const startBtn = document.getElementById("startBtn");
const nextBtn = document.getElementById("nextBtn");

startBtn.addEventListener("click", startExam);
nextBtn.addEventListener("click", nextQuestion);
document.getElementById("retryBtn").addEventListener("click", resetExam);

function startExam() {
    currentSubject = document.getElementById("subjectSelect").value;
    currentQuestions = questionBank[currentSubject];

    currentIndex = 0;
    score = 0;
    answers = [];
    timeLeft = 600;

    selectionArea.style.display = "none";
    resultArea.style.display = "none";
    examArea.style.display = "block";

    showQuestion();

    updateTimer();

    timerInterval = setInterval(function () {
        timeLeft--;
        updateTimer();

        if (timeLeft <= 0) {
            finishExam();
        }
    }, 1000);
}

function showQuestion() {
    const question = currentQuestions[currentIndex];

    document.getElementById("questionNumber").textContent =
        `Question ${currentIndex + 1} / ${currentQuestions.length}`;

    document.getElementById("questionText").textContent = question.q;

    const optionsArea = document.getElementById("optionsArea");
    optionsArea.innerHTML = "";

    question.o.forEach(function (option, index) {
        const label = document.createElement("label");
        label.className = "option";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "answer";
        radio.value = index;

        label.appendChild(radio);
        label.appendChild(document.createTextNode(option));
        optionsArea.appendChild(label);
    });

    nextBtn.textContent =
        currentIndex === currentQuestions.length - 1
            ? "Submit Exam"
            : "Next Question";
}

function nextQuestion() {
    const selected = document.querySelector(
        'input[name="answer"]:checked'
    );

    if (!selected) {
        alert("Please select an answer.");
        return;
    }

    answers[currentIndex] = Number(selected.value);

    if (answers[currentIndex] === currentQuestions[currentIndex].a) {
        score++;
    }

    currentIndex++;

    if (currentIndex < currentQuestions.length) {
        showQuestion();
    } else {
        finishExam();
    }
}

function updateTimer() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    document.getElementById("timer").textContent =
        `Time: ${minutes}:${String(seconds).padStart(2, "0")}`;
}

function finishExam() {
    clearInterval(timerInterval);

    examArea.style.display = "none";
    resultArea.style.display = "block";

    const percentage = (score / currentQuestions.length) * 100;

    document.getElementById("subjectResult").textContent =
        "Subject: " + currentSubject.toUpperCase();

    document.getElementById("scoreResult").textContent =
        "Your Score: " + score + " / " + currentQuestions.length;

    document.getElementById("percentageResult").textContent =
        "Percentage: " + percentage.toFixed(2) + "%";

    const result = {
        subject: currentSubject,
        score: score,
        total: currentQuestions.length,
        percentage: Number(percentage.toFixed(2)),
        date: new Date().toLocaleString()
    };

    const history = JSON.parse(
        localStorage.getItem("lifehubResults") || "[]"
    );

    history.push(result);

    localStorage.setItem("lifehubResults", JSON.stringify(history));
}

function resetExam() {
    clearInterval(timerInterval);

    resultArea.style.display = "none";
    examArea.style.display = "none";
    selectionArea.style.display = "block";
}
