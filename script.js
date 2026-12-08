
const midiInput = document.getElementById("midiFile");
const midiName = document.getElementById("midiName");
const fileName = document.getElementById("fileName");
const status = document.getElementById("status");

const infoButton = document.getElementById("infoButton");
const aboutModal = document.getElementById("aboutModal");
const closeAbout = document.getElementById("closeAbout");
const convertButton = document.getElementById("convertButton");
const txtPreview = document.getElementById("txtPreview");
const resultSection = document.getElementById("resultSection");
const downloadButton = document.getElementById("downloadButton");

let generatedText = "";
let generatedFilename = "";

let selectedMidi = null;
let midiData = null;

// Select MIDI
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

  midiName.value = selectedMidi.name.replace(/\.(mid|midi)$/i, "");
  midiName.disabled = false;
  fileName.textContent = selectedMidi.name;

  status.textContent = "Reading MIDI...";

  try {
    if (typeof Midi === "undefined") {
      throw new Error("MIDI library not loaded");
    }

    const buffer = await selectedMidi.arrayBuffer();
    midiData = new Midi(buffer);

    status.textContent = "MIDI loaded successfully!";
  } catch (error) {
    midiData = null;
    status.textContent = "Could not read MIDI file.";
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

// Option Info
document.querySelectorAll(".option-info").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();

    alert(button.dataset.info);
  });
});

// Download generated TXT
downloadButton.addEventListener("click", () => {
  if (!generatedText) return;

  const blob = new Blob(
    [generatedText],
    { type: "text/plain;charset=utf-8" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = generatedFilename;
  link.click();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
});

// Convert MIDI to TXT
convertButton.addEventListener("click", () => {
  if (!midiData) {
    status.textContent = "Please select a valid MIDI file!";
    return;
  }

  const customName = midiName.value.trim();

  if (!customName) {
    status.textContent = "Please enter a MIDI name!";
    midiName.focus();
    return;
  }

  try {
    const tracks = midiData.tracks;

    const totalTracks = tracks.length;

    const totalNotes = tracks.reduce(
      (sum, track) => sum + track.notes.length, 0
    );

    const duration = midiData.duration;
    const ticksPerBeat = midiData.header.ppq;

    const tempos = midiData.header.tempos;
    const bpm = tempos.length > 0 ? tempos[0].bpm : 120;

    // TXT header
    const output = [
      customName,
      bpm,
      totalTracks,
      totalNotes,
      duration.toFixed(3),
      ticksPerBeat
    ];

    // Note data
    for (const track of tracks) {
      const instrument = track.instrument.number;
      const channel = track.channel + 1;

      for (const note of track.notes) {
        const start = note.time;
        const long = note.duration;
        const velocity = Math.round(note.velocity * 127);

        const pan = 0;
        const color = 0;

        output.push([
          note.midi,
          start.toFixed(3),
          long.toFixed(3),
          velocity,
          instrument,
          channel,
          pan,
          color
        ].join(" "));
      }
    }

    // Display generated TXT
    generatedText = output.join("\n");
    generatedFilename = customName + ".txt";

    txtPreview.textContent = generatedText;
    resultSection.hidden = false;

    // Temporary button message
    convertButton.textContent = "generated! check below";

    setTimeout(() => {
      convertButton.textContent = "CONVERT TO TXT";
    }, 2000);

    status.textContent = "TXT generated successfully!";

  } catch (error) {
    status.textContent = "Conversion failed.";
    console.error(error);
  }
});

// Close About with Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    aboutModal.hidden = true;
  }
});

