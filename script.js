
const midiInput = document.getElementById("midiFile");
const fileName = document.getElementById("fileName");
const status = document.getElementById("status");

const infoButton = document.getElementById("infoButton");
const aboutModal = document.getElementById("aboutModal");
const closeAbout = document.getElementById("closeAbout");
const convertButton = document.getElementById("convertButton");

// Selected MIDI file
let selectedMidi = null;

// File selection
midiInput.addEventListener("change", () => {
  selectedMidi = midiInput.files[0] || null;

  if (selectedMidi) {
    fileName.textContent = selectedMidi.name;
    status.textContent = "MIDI file selected!";
  } else {
    fileName.textContent = "No file selected";
    status.textContent = "Waiting for MIDI file...";
  }
});

// About / Info
infoButton.addEventListener("click", () => {
  aboutModal.hidden = false;
});

closeAbout.addEventListener("click", () => {
  aboutModal.hidden = true;
});

aboutModal.addEventListener("click", (event) => {
  if (event.target === aboutModal) {
    aboutModal.hidden = true;
  }
});

// Conversion button
convertButton.addEventListener("click", () => {
  if (!selectedMidi) {
    status.textContent = "Please select a MIDI file first!";
    return;
  }

  status.textContent = "MIDI selected. Converter not implemented yet.";
});

// Close About with Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    aboutModal.hidden = true;
  }
});
