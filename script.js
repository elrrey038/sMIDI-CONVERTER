
const midiInput = document.getElementById("midiFile");
const midiName = document.getElementById("midiName");
const fileName = document.getElementById("fileName");
const status = document.getElementById("status");

const infoButton = document.getElementById("infoButton");
const aboutModal = document.getElementById("aboutModal");
const closeAbout = document.getElementById("closeAbout");
const convertButton = document.getElementById("convertButton");

let selectedMidi = null;
let midiData = null;

// Select MIDI file
midiInput.addEventListener("change", async () => {
  selectedMidi = midiInput.files[0] || null;
  midiData = null;

  if (!selectedMidi) {
    fileName.textContent = "No file selected";
    midiName.value = "";
    midiName.disabled = true;
    status.textContent = "Waiting for MIDI file...";
    return;
  }

  const originalName = selectedMidi.name.replace(/\.(mid|midi)$/i, "");

  fileName.textContent = selectedMidi.name;
  midiName.value = originalName;
  midiName.disabled = false;

  status.textContent = "Reading MIDI...";

  try {
    const buffer = await selectedMidi.arrayBuffer();
    midiData = new Midi.Midi(buffer);

    status.textContent = "MIDI loaded successfully!";
  } catch (error) {
    midiData = null;
    status.textContent = "Could not read this MIDI file.";
    console.error(error);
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

// Convert button (information preview for now)
convertButton.addEventListener("click", () => {
  if (!midiData) {
    status.textContent = "Please select a valid MIDI file!";
    return;
  }

  if (!midiName.value.trim()) {
    status.textContent = "Please enter a MIDI name!";
    midiName.focus();
    return;
  }

  const totalTracks = midiData.tracks.length;

  const totalNotes = midiData.tracks.reduce(
    (total, track) => total + track.notes.length,
    0
  );

  const duration = midiData.duration;
  const ticksPerBeat = midiData.header.ppq;

  const tempos = midiData.header.tempos;
  const bpm = tempos.length > 0 ? tempos[0].bpm : 120;

  status.textContent =
    `Loaded: ${totalTracks} tracks, ${totalNotes} notes, ${bpm} BPM`;

  console.log({
    name: midiName.value.trim(),
    bpm,
    totalTracks,
    totalNotes,
    duration,
    ticksPerBeat
  });
});

// Close About with Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    aboutModal.hidden = true;
  }
});
