
const midiInput = document.getElementById("midiFile");
const midiName = document.getElementById("midiName");
const fileName = document.getElementById("fileName");
const status = document.getElementById("status");

const infoButton = document.getElementById("infoButton");
const aboutModal = document.getElementById("aboutModal");
const closeAbout = document.getElementById("closeAbout");
const convertButton = document.getElementById("convertButton");

let selectedMidi = null;

// MIDI file selection
midiInput.addEventListener("change", () => {
  selectedMidi = midiInput.files[0] || null;

  if (selectedMidi) {
    const originalName = selectedMidi.name.replace(/\.(mid|midi)$/i, "");

    fileName.textContent = selectedMidi.name;
    midiName.value = originalName;
    midiName.disabled = false;

    status.textContent = "MIDI file selected!";
  } else {
    fileName.textContent = "No file selected";
    midiName.value = "";
    midiName.disabled = true;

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

  const customName = midiName.value.trim();

  if (!customName) {
    status.textContent = "Please enter a MIDI name!";
    midiName.focus();
    return;
  }

  status.textContent = "MIDI name ready: " + customName;
});

// Close About with Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    aboutModal.hidden = true;
  }
});
