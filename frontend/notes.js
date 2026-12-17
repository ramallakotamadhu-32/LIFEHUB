
const studyNotes = {

    digital: {
        title: "Digital Electronics",
        content: `
1. Logic Gates

Logic gates are basic building blocks of digital circuits.

AND Gate:
Output is 1 when all inputs are 1.

OR Gate:
Output is 1 when at least one input is 1.

NOT Gate:
Produces the complement of the input.

2. Boolean Algebra

Boolean algebra uses binary values 0 and 1.

Important laws:
A + 0 = A
A . 1 = A
A + 1 = 1
A . 0 = 0

3. Flip-Flops

Flip-flops are memory elements that store one bit of data.

Types:
SR Flip-Flop
JK Flip-Flop
D Flip-Flop
T Flip-Flop
`
    },

    micro: {
        title: "Microprocessors - 8086",
        content: `
1. Introduction

8086 is a 16-bit microprocessor developed by Intel.

2. Architecture

The 8086 contains two main units:

Bus Interface Unit (BIU)
Execution Unit (EU)

3. Registers

General purpose registers:
AX, BX, CX, DX

Pointer and index registers:
SP, BP, SI, DI

4. Addressing Modes

Immediate addressing
Register addressing
Direct addressing
Register indirect addressing
`
    },

    microcontroller: {
        title: "Microcontrollers - 8051",
        content: `
1. Introduction

8051 is an 8-bit microcontroller.

2. Features

8-bit CPU
4 KB internal program memory in the classic 8051
128 bytes internal RAM
32 I/O pins
Two timers

3. Special Function Registers

ACC
B
PSW
SP
DPTR

4. Applications

Embedded systems
Automation
Electronic control systems
`
    },

    iot: {
        title: "Internet of Things",
        content: `
1. Introduction

IoT means Internet of Things.

It connects physical devices to the internet.

2. Components

Sensors
Microcontrollers
Internet connectivity
Cloud platforms
Applications

3. Examples

Smart home
Smart agriculture
Smart healthcare

4. Communication Protocols

MQTT
HTTP
CoAP
`
    },

    communication: {
        title: "Communication Systems",
        content: `
1. Introduction

Communication systems transfer information from one place to another.

2. Types of Communication

Analog communication
Digital communication

3. Modulation

Modulation is the process of changing a carrier signal according to the information signal.

Types:
AM - Amplitude Modulation
FM - Frequency Modulation
PM - Phase Modulation

4. Error Control

Error detection and correction improve communication reliability.
`
    },

    programming: {
        title: "Programming Fundamentals",
        content: `
1. Introduction

Programming means writing instructions for a computer.

2. Python

Python is a high-level programming language.

Example:

print("Hello World")

3. Variables

Variables store data values.

Example:

name = "Madhu"
age = 20

4. Loops

Loops repeat a block of code.

Types:
For loop
While loop
`
    }
};

function openNote(subject) {

    const note = studyNotes[subject];

    if (!note) return;

    document.getElementById("noteTitle").textContent = note.title;
    document.getElementById("noteContent").textContent = note.content;

    document.getElementById("noteViewer").style.display = "block";

    document.getElementById("noteViewer").scrollIntoView({
        behavior: "smooth"
    });
}

function closeNote() {
    document.getElementById("noteViewer").style.display = "none";
}

document.getElementById("searchInput").addEventListener("input", function () {

    const searchValue = this.value.toLowerCase();

    document.querySelectorAll(".note-card").forEach(card => {

        const cardText = card.textContent.toLowerCase();

        card.style.display = cardText.includes(searchValue)
            ? "block"
            : "none";

    });

});
