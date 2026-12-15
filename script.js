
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
const resultSection = document.getElementById("resultSection");
const listDownloads = document.getElementById("listDownloads");
const downloadAllButton = document.getElementById("downloadAllButton");

// VOLUME
const customVolume = document.getElementById("customVolume");
const volumeSlider = document.getElementById("volumeSlider");
const volumeValue = document.getElementById("volumeValue");

// MIDI EVENTS
const includeEvents = document.getElementById("includeEvents");
const preserveTempo = document.getElementById("preserveTempo");
const programChanges = document.getElementById("programChanges");

let selectedMidi = null;
let midiData = null;

let generatedLists = [];
let generatedFilename = "";

const MAX_LIST_ELEMENTS = 200000;
const RECORDS_PER_ELEMENT = 16;

// =========================
// INITIAL SETTINGS
// =========================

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
// FILE NAME
// =========================

function safeFilename(name) {
  return name.replace(/[<>:"/\\|?*]/g, "_").trim() || "MIDI";
}

// =========================
// SELECT MIDI
// =========================

midiInput.addEventListener("change", async () => {
  selectedMidi = midiInput.files[0] || null;
  midiData = null;

  generatedLists = [];
  listDownloads.innerHTML = "";
  resultSection.hidden = true;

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
// PACK RECORDS
// =========================

function packRecords(records) {
  const elements = [];

  for (let i = 0; i < records.length; i += RECORDS_PER_ELEMENT) {
    const group = records.slice(i, i + RECORDS_PER_ELEMENT);

    elements.push(group.join(" {end} "));
  }

  return elements;
}

// =========================
// SPLIT INTO SCRATCH LISTS
// =========================

function createDataLists(records) {
  const packedElements = packRecords(records);
  const lists = [];

  for (
    let i = 0;
    i < packedElements.length;
    i += MAX_LIST_ELEMENTS
  ) {
    const listNumber = lists.length + 1;

    lists.push({
      name: `MIDI-${listNumber}`,
      elements: packedElements.slice(
        i,
        i + MAX_LIST_ELEMENTS
      )
    });
  }

  return lists;
}

// =========================
// DOWNLOAD ONE LIST
// =========================

function downloadText(filename, content) {
  const blob = new Blob(
    [content],
    { type: "text/plain;charset=utf-8" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

// =========================
// DISPLAY GENERATED LISTS
// =========================

function displayLists() {
  listDownloads.innerHTML = "";

  for (const list of generatedLists) {
    const section = document.createElement("section");
    section.className = "generated-list";

    const heading = document.createElement("h3");
    heading.textContent = list.name;

    const count = document.createElement("p");
    count.textContent =
      `${list.elements.length.toLocaleString()} elements`;

    const downloadButton = document.createElement("button");
    downloadButton.type = "button";
    downloadButton.textContent = "Download";

    downloadButton.addEventListener("click", () => {
      downloadText(
        `${list.name}_imported.txt`,
        list.elements.join("\n")
      );
    });

    section.appendChild(heading);
    section.appendChild(count);
    section.appendChild(downloadButton);

    listDownloads.appendChild(section);
  }
}

// =========================
// DOWNLOAD ALL AS ZIP
// =========================

downloadAllButton.addEventListener("click", async () => {
  if (generatedLists.length === 0) return;

  if (typeof JSZip === "undefined") {
    status.textContent = "ZIP library not loaded.";
    return;
  }

  try {
    downloadAllButton.disabled = true;
    downloadAllButton.textContent = "Creating ZIP...";

    const zip = new JSZip();

    for (const list of generatedLists) {
      zip.file(
        `${list.name}_imported.txt`,
        list.elements.join("\n")
      );
    }

    const blob = await zip.generateAsync({
      type: "blob"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${generatedFilename}_all_lists.zip`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);

    status.textContent = "ZIP generated successfully!";
  } catch (error) {
    status.textContent = "Could not create ZIP.";
    console.error(error);
  } finally {
    downloadAllButton.disabled = false;
    downloadAllButton.textContent = "Download All";
  }
});

// =========================
// CONVERT MIDI TO TXT LISTS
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
    const noteRecords = [];

    // GENERAL VOLUME
    const volume = customVolume.checked
      ? Number(volumeSlider.value)
      : 100;

    // EVENT SETTINGS
    const eventsEnabled = includeEvents.checked ? 1 : 0;

    // Event records are not implemented in this version.
    const totalEvents = 0;

    // FILTER TRACKS AND COLLECT NOTES
    for (const track of tracks) {
      const instrument = track.instrument.number;
      const channel = track.channel + 1;

      // Piano only
      if (document.getElementById("pianoOnly").checked) {
        if (instrument !== 0) continue;
      }

      // Ignore percussion
      if (document.getElementById("ignorePercussion").checked) {
        if (track.channel === 9) continue;
      }

      // Remove empty tracks
      if (
        document.getElementById("removeEmpty").checked &&
        track.notes.length === 0
      ) {
        continue;
      }

      for (const note of track.notes) {
        const type = "NO";

        const start = note.time;
        const noteDuration = note.duration;

        const velocity = Math.round(note.velocity * 127);

        // Independent note volume
        const noteVolume = 100;

        const pan = 0;

        const color = document.getElementById("noteColors").checked
          ? 0
          : 0;

        const record = [
          type,
          note.midi,
          start.toFixed(3),
          noteDuration.toFixed(3),
          velocity,
          noteVolume,
          instrument,
          channel,
          pan,
          color
        ].join(" ");

        noteRecords.push(record);
      }
    }

    // MIDI INFO
    const tempos = midiData.header.tempos;
    const bpm = tempos.length > 0 ? tempos[0].bpm : 120;

    const totalTracks = tracks.length;
    const totalNotes = noteRecords.length;
    const duration = midiData.duration;
    const ticksPerBeat = midiData.header.ppq;

    const infoElements = [
      safeFilename(customName),
      bpm,
      totalTracks,
      totalNotes,
      duration.toFixed(3),
      ticksPerBeat,
      eventsEnabled,
      totalEvents,
      volume
    ].map(String);

    // CREATE DATA LISTS
    const dataLists = createDataLists(noteRecords);

    generatedLists = [
      {
        name: "MIDI-INFO",
        elements: infoElements
      },
      ...dataLists
    ];

    generatedFilename = safeFilename(customName);

    // DISPLAY LIST NAMES AND COUNTS
    displayLists();

    resultSection.hidden = false;

    convertButton.textContent = "GENERATED! CHECK BELOW";

    setTimeout(() => {
      convertButton.textContent = "CONVERT TO TXT";
    }, 2000);

    status.textContent =
      `Generated ${generatedLists.length} lists successfully!`;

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
