
const midiInput = document.getElementById("midiFile");
const midiName = document.getElementById("midiName");
const fileName = document.getElementById("fileName");
const status = document.getElementById("status");

const infoButton = document.getElementById("infoButton");
const aboutModal = document.getElementById("aboutModal");
const closeAbout = document.getElementById("closeAbout");

const optionInfoModal = document.getElementById("optionInfoModal");
const closeOptionInfo = document.getElementById("closeOptionInfo");
const optionInfoTitle = document.getElementById("optionInfoTitle");
const optionInfoText = document.getElementById("optionInfoText");

const convertButton = document.getElementById("convertButton");
const txtPreview = document.getElementById("txtPreview");
const resultSection = document.getElementById("resultSection");
const downloadButton = document.getElementById("downloadButton");

// VOLUME
const customVolume = document.getElementById("customVolume");
const volumeSlider = document.getElementById("volumeSlider");
const volumeValue = document.getElementById("volumeValue");

// MIDI EVENTS
const includeEvents = document.getElementById("includeEvents");
const preserveTempo = document.getElementById("preserveTempo");
const programChanges = document.getElementById("programChanges");

let generatedText = "";
let generatedFilename = "";

let selectedMidi = null;
let midiData = null;

// =========================
// INITIAL SETTINGS
// =========================

// Preserve Tempo was checked by default previously.
preserveTempo.checked = true;

// =========================
// CUSTOM VOLUME
// =========================

function updateVolumeControl() {
  volumeSlider.disabled = !customVolume.checked;

  volumeValue.textContent = customVolume.checked
    ? volumeSlider.value
    : "100";
}

customVolume.addEventListener("change", updateVolumeControl);

volumeSlider.addEventListener("input", () => {
  volumeValue.textContent = volumeSlider.value;
});

updateVolumeControl();

// =========================
// MIDI EVENTS
// =========================

function updateEventOptions() {
  const enabled = includeEvents.checked;

  preserveTempo.disabled = !enabled;
  programChanges.disabled = !enabled;
}

includeEvents.addEventListener("change", updateEventOptions);

updateEventOptions();

// =========================
// SELECT MIDI
// =========================

midiInput.addEventListener("change", async () => {
  selectedMidi = midiInput.files[0] || null;
  midiData = null;

  resultSection.hidden = true;
  generatedText = "";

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

// =========================
// ABOUT / INFO
// =========================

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

// =========================
// OPTION INFO
// =========================

document.querySelectorAll(".option-info").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();

    const label = button.closest("label");
    const optionName = label.querySelector("span").textContent;

    optionInfoTitle.textContent = optionName;
    optionInfoText.textContent = button.dataset.info;

    optionInfoModal.hidden = false;
  });
});

closeOptionInfo.addEventListener("click", () => {
  optionInfoModal.hidden = true;
});

optionInfoModal.addEventListener("click", (event) => {
  if (event.target === optionInfoModal) {
    optionInfoModal.hidden = true;
  }
});

// =========================
// DOWNLOAD TXT
// =========================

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

// =========================
// CONVERT MIDI TO TXT
// =========================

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
      (sum, track) => sum + track.notes.length,
      0
    );

    const duration = midiData.duration;
    const ticksPerBeat = midiData.header.ppq;

    const tempos = midiData.header.tempos;
    const bpm = tempos.length > 0 ? tempos[0].bpm : 120;

    // GENERAL VOLUME
    const volume = customVolume.checked
      ? Number(volumeSlider.value)
      : 100;

    // EVENT SETTINGS
    const eventsEnabled = includeEvents.checked ? 1 : 0;

    // Event rows will be implemented later.
    const totalEvents = 0;

    // TXT HEADER
    const output = [
      customName,
      bpm,
      totalTracks,
      totalNotes,
      duration.toFixed(3),
      ticksPerBeat,
      eventsEnabled,
      totalEvents,
      volume
    ];

    // NOTE DATA
    for (const track of tracks) {
      const instrument = track.instrument.number;
      const channel = track.channel + 1;

      for (const note of track.notes) {
        const type = 1;

        const start = note.time;
        const duration = note.duration;

        const velocity = Math.round(note.velocity * 127);

        // Independent note volume.
        // Default value until a separate MIDI-to-Scratch
        // volume mapping is defined.
        const noteVolume = 100;

        const pan = 0;
        const color = 0;

        output.push([
          type,
          note.midi,
          start.toFixed(3),
          duration.toFixed(3),
          velocity,
          noteVolume,
          instrument,
          channel,
          pan,
          color
        ].join(" "));
      }
    }

    // DISPLAY GENERATED TXT
    generatedText = output.join("\n");
    generatedFilename = customName + ".txt";

    txtPreview.textContent = generatedText;
    resultSection.hidden = false;

    convertButton.textContent = "GENERATED! CHECK BELOW";

    setTimeout(() => {
      convertButton.textContent = "CONVERT TO TXT";
    }, 2000);

    status.textContent = "TXT generated successfully!";

  } catch (error) {
    status.textContent = "Conversion failed.";
    console.error(error);
  }
});

// =========================
// CLOSE MODALS WITH ESCAPE
// =========================

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    aboutModal.hidden = true;
    optionInfoModal.hidden = true;
  }
});
