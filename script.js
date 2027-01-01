
const $ = selector => document.querySelector(selector);

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;


// ==========================================
// 1. MUSEUM COLLECTION
// ==========================================

const items = [
  {
    name: "Floppy Disk",
    year: 1971,
    cat: "Storage",
    wiki: "Floppy_disk",
    intro: "A thin magnetic disk that carried files between computers.",
    how: "A drive spun the disk while a magnetic read/write head accessed the information.",
    big: "It made software and documents portable, changing how people shared computer files.",
    why: "Its limited storage capacity made it unsuitable for increasingly large files.",
    next: "CDs, USB drives and cloud storage.",
    fact: "The familiar save icon used in many applications is still shaped like a floppy disk."
  },
  {
    name: "Pager",
    year: 1964,
    cat: "Communication",
    wiki: "Pager",
    intro: "A pocket-sized receiver that alerted people when someone wanted to reach them.",
    how: "Radio transmitters sent signals containing a number or a short message to the device.",
    big: "It allowed people to receive alerts even when they were away from a telephone.",
    why: "Mobile phones eventually offered more complete two-way communication.",
    next: "Mobile phones and smartphones.",
    fact: "Pagers continued to be used in certain professional environments long after mobile phones became common."
  },
  {
    name: "Apple iPod",
    year: 2001,
    cat: "Audio",
    wiki: "IPod",
    intro: "A pocket-sized digital music library.",
    how: "Early models stored music digitally on an internal hard drive and used a click wheel for navigation.",
    big: "It made carrying a large music collection around remarkably convenient.",
    why: "Smartphones gradually absorbed dedicated music-player functions.",
    next: "Smartphones and music-streaming services.",
    fact: "The original iPod was introduced with the promise of carrying 1,000 songs in your pocket."
  },
  {
    name: "Nokia 3310",
    year: 2000,
    cat: "Communication",
    wiki: "Nokia_3310",
    intro: "A famous mobile phone remembered for its simple design and durability.",
    how: "It used GSM cellular networks for calls and SMS messages.",
    big: "Its battery life, simple interface and accessible design made it hugely popular.",
    why: "Touchscreen smartphones changed what people expected a mobile phone to do.",
    next: "Modern smartphones.",
    fact: "The phone became particularly famous for the game Snake II."
  },
  {
    name: "Sony Walkman",
    year: 1979,
    cat: "Audio",
    wiki: "Walkman",
    intro: "A portable cassette player that brought private music listening to everyday life.",
    how: "A motor pulled magnetic tape past a playback head, converting recorded signals into sound.",
    big: "It made listening to personal music while travelling possible.",
    why: "CD players and digital music offered new ways to carry and access music.",
    next: "MP3 players and music-streaming services.",
    fact: "The first Walkman cassette player was the TPS-L2."
  },
  {
    name: "VHS Cassette",
    year: 1976,
    cat: "Video",
    wiki: "VHS",
    intro: "A magnetic tape format that transformed home entertainment.",
    how: "A rotating video head read magnetic information recorded across the tape.",
    big: "Families could record television programmes and watch rented films at home.",
    why: "DVDs and digital video offered more convenient viewing experiences.",
    next: "DVDs, digital video and streaming.",
    fact: "VHS competed with Betamax in a famous home-video format rivalry."
  },
  {
    name: "Compact Disc",
    year: 1982,
    cat: "Storage",
    wiki: "Compact_disc",
    intro: "A shiny optical disc that transformed digital music and data storage.",
    how: "A laser read microscopic patterns on the disc and interpreted them as digital information.",
    big: "It offered clear digital audio and convenient access to individual tracks.",
    why: "Digital downloads and online services reduced the need for physical discs.",
    next: "USB storage and digital streaming.",
    fact: "A standard audio CD was originally designed to hold approximately 74 minutes of music."
  },
  {
    name: "Film Camera",
    year: 1888,
    cat: "Photography",
    wiki: "Box_camera",
    intro: "A camera that captured photographs using light-sensitive film.",
    how: "A shutter allowed light to reach film, which was later chemically developed.",
    big: "Roll film helped make photography accessible to more everyday users.",
    why: "Digital cameras offered instant previews and eliminated the need to develop every image.",
    next: "Digital cameras and smartphones.",
    fact: "Kodak popularised the phrase: You press the button, we do the rest."
  }
];

items.sort((a, b) => a.year - b.year);


// ==========================================
// 2. HELPER FUNCTIONS
// ==========================================

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}

function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function decade(item) {
  return Math.floor(item.year / 10) * 10;
}

function imageMarkup(item, extraClass = "") {
  if (item.image) {
    return `
      <img
        class="${extraClass}"
        src="${escapeHTML(item.image)}"
        alt="${escapeHTML(item.name)}"
        loading="lazy"
      >
    `;
  }

  return `
    <div class="artifact-placeholder">
      ${escapeHTML(item.name.slice(0, 1))}
    </div>
  `;
}


// ==========================================
// 3. LOAD REAL EXHIBIT PHOTOGRAPHS
// ==========================================

async function loadPhotos() {
  await Promise.all(
    items.map(async item => {
      try {
        const url =
          "https://en.wikipedia.org/api/rest_v1/page/summary/" +
          encodeURIComponent(item.wiki);

        const response = await fetch(url);

        if (!response.ok) return;

        const data = await response.json();

        item.image = data.thumbnail?.source || null;

      } catch (error) {
        console.warn("Could not load image for:", item.name);
      }
    })
  );

  renderArchive();
  renderTimeline();

  const featured = items.find(item => item.name === "Floppy Disk");

  if (featured?.image) {
    $("#heroImage").src = featured.image;
  }

  renderQuestion();
}


// ==========================================
// 4. ARCHIVE: SEARCH, FILTER AND SORT
// ==========================================

const categorySelect = $("#cat");

const categories = [...new Set(items.map(item => item.cat))];

categorySelect.innerHTML =
  '<option value="">All categories</option>' +
  categories.map(category =>
    `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`
  ).join("");


let selectedEra = null;

function renderArchive() {

  const query = $("#search").value.trim().toLowerCase();
  const category = $("#cat").value;
  const sorting = $("#sort").value;

  let filtered = items.filter(item => {

    const matchesSearch =
      item.name.toLowerCase().includes(query) ||
      item.cat.toLowerCase().includes(query) ||
      item.intro.toLowerCase().includes(query);

    const matchesCategory =
      !category || item.cat === category;

    const matchesEra =
      selectedEra === null || decade(item) === selectedEra;

    return matchesSearch && matchesCategory && matchesEra;
  });

  if (sorting === "new") {
    filtered.sort((a, b) => b.year - a.year);
  } else if (sorting === "az") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    filtered.sort((a, b) => a.year - b.year);
  }

  $("#grid").innerHTML = filtered.map(item => {

    const index = items.indexOf(item);

    return `
      <button
        class="exhibit-card"
        type="button"
        data-open="${index}"
        aria-label="Explore ${escapeHTML(item.name)}"
      >

        <span class="card-index">
          ARCHIVE / ${String(index + 1).padStart(2, "0")}
        </span>

        <div class="artifact-visual">
          ${imageMarkup(item, "artifact-image")}
        </div>

        <div class="card-info">

          <span class="category-label">
            ${escapeHTML(item.cat)} / ${item.year}
          </span>

          <h3>${escapeHTML(item.name)}</h3>

          <p>${escapeHTML(item.intro)}</p>

          <div class="card-bottom">
            <span>EXPLORE EXHIBIT</span>
            <span class="card-arrow">↗</span>
          </div>

        </div>

      </button>
    `;
  }).join("");

  if (filtered.length === 0) {
    $("#grid").innerHTML = `
      <p class="empty-notes">
        No exhibits found. Try another search or select all decades.
      </p>
    `;
  }

  $("#grid").setAttribute(
    "aria-label",
    `${filtered.length} exhibits displayed`
  );
}

$("#search").addEventListener("input", renderArchive);
$("#cat").addEventListener("change", renderArchive);
$("#sort").addEventListener("change", renderArchive);


// ==========================================
// 5. INDIVIDUAL EXHIBIT DETAILS
// ==========================================

const modal = $("#modal");

function openExhibit(index) {

  const item = items[index];

  if (!item) return;

  const previous = (index - 1 + items.length) % items.length;
  const next = (index + 1) % items.length;

  modal.innerHTML = `
    <div class="modal-content">

      <div class="modal-top">

        <div class="modal-image">
          ${imageMarkup(item)}
        </div>

        <div>

          <span class="category-label">
            MUSEUM ARCHIVE / ${escapeHTML(item.cat)}
          </span>

          <h2>${escapeHTML(item.name)}</h2>

          <span class="modal-year">
            INTRODUCED: ${item.year}
          </span>

          <p class="modal-intro">
            ${escapeHTML(item.intro)}
          </p>

        </div>

      </div>

      <div class="modal-facts">

        <div>
          <h3>How it worked</h3>
          <p>${escapeHTML(item.how)}</p>
        </div>

        <div>
          <h3>Why it mattered</h3>
          <p>${escapeHTML(item.big)}</p>
        </div>

        <div>
          <h3>Why it faded</h3>
          <p>${escapeHTML(item.why)}</p>
        </div>

        <div>
          <h3>What replaced it</h3>
          <p>${escapeHTML(item.next)}</p>
        </div>

        <div>
          <h3>Did you know?</h3>
          <p>${escapeHTML(item.fact)}</p>
        </div>

      </div>

      <div class="modal-bottom">

        <button type="button" data-modal-prev="${previous}">
          ← Previous
        </button>

        <a
          href="https://en.wikipedia.org/wiki/${encodeURIComponent(item.wiki)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          READ MORE ↗
        </a>

        <button type="button" data-modal-next="${next}">
          Next →
        </button>

        <button type="button" data-close>
          Close ✕
        </button>

      </div>

    </div>
  `;

  // Remember which exhibit is on screen so keyboard navigation can cycle.
  modal.dataset.currentIndex = String(index);

  if (!modal.open) {
    modal.showModal();
  }

  modal.scrollTop = 0;
}


// ==========================================
// 5.1 MODAL KEYBOARD NAVIGATION
// ==========================================

// ArrowLeft / ArrowRight move between exhibits while the detail modal is
// open. They are ignored when the modal is closed and when focus is inside
// a form field, so the bindings never affect other screens.
document.addEventListener("keydown", event => {

  if (!modal.open) return;

  if (event.defaultPrevented) return;

  const target = event.target;

  const isFormField =
    target instanceof HTMLElement &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.tagName === "SELECT" ||
      target.isContentEditable);

  if (isFormField) return;

  const current = Number(modal.dataset.currentIndex);

  if (!Number.isInteger(current)) return;

  if (event.key === "ArrowRight") {
    openExhibit((current + 1) % items.length);
    event.preventDefault();
  } else if (event.key === "ArrowLeft") {
    openExhibit((current - 1 + items.length) % items.length);
    event.preventDefault();
  }

});


// ==========================================
// 6. TIMELINE
// ==========================================

const decadeContainer = $("#decades");

const decades = [...new Set(items.map(decade))].sort((a, b) => a - b);

function renderDecadeButtons() {

  const options = [null, ...decades];

  decadeContainer.innerHTML = options.map(year => {

    const active = selectedEra === year;

    return `
      <button
        class="chip ${active ? "active" : ""}"
        data-era="${year === null ? "all" : year}"
        aria-pressed="${active}"
      >
        ${year === null ? "All decades" : year + "s"}
      </button>
    `;

  }).join("");
}


function renderTimeline() {

  const filtered = items.filter(item =>
    selectedEra === null || decade(item) === selectedEra
  );

  $("#line").innerHTML = filtered.map(item => {

    const index = items.indexOf(item);

    return `
      <button class="timeline-event" type="button" data-open="${index}">

        <span class="timeline-year">${item.year}</span>

        <h3>${escapeHTML(item.name)}</h3>

        <p>${escapeHTML(item.intro)}</p>

      </button>
    `;

  }).join("");

  renderDecadeButtons();
}


decadeContainer.addEventListener("click", event => {

  const button = event.target.closest("[data-era]");

  if (!button) return;

  selectedEra =
    button.dataset.era === "all"
      ? null
      : Number(button.dataset.era);

  renderTimeline();
  renderArchive();

});


// ==========================================
// 7. CENTRAL CLICK HANDLER
// ==========================================

document.addEventListener("click", event => {

  const openButton = event.target.closest("[data-open]");

  if (openButton) {
    openExhibit(Number(openButton.dataset.open));
    return;
  }

  const previousButton = event.target.closest("[data-modal-prev]");

  if (previousButton) {
    openExhibit(Number(previousButton.dataset.modalPrev));
    return;
  }

  const nextButton = event.target.closest("[data-modal-next]");

  if (nextButton) {
    openExhibit(Number(nextButton.dataset.modalNext));
    return;
  }

  const closeButton = event.target.closest("[data-close]");

  if (closeButton) {
    modal.close();
  }

});

modal.addEventListener("click", event => {
  if (event.target === modal) {
    modal.close();
  }
});


// ==========================================
// 8. GUESS THE GADGET QUIZ
// ==========================================

let quizDeck = [];
let questionNumber = 0;
let score = 0;
let answered = false;

function startQuiz() {

  quizDeck = shuffle(items);
  questionNumber = 0;
  score = 0;

  renderQuestion();
}


function renderQuestion() {

  const game = $("#game");

  if (questionNumber >= quizDeck.length) {

    game.innerHTML = `
      <div class="game-header">
        <span>ARCHIVE CHALLENGE COMPLETED</span>
        <span>FINAL RESULT</span>
      </div>

      <div style="text-align:center;padding:55px 10px">

        <p class="section-kicker">YOUR MEMORY IS IMPRESSIVE</p>

        <h2 style="font-size:4rem">
          ${score} <em>/ ${quizDeck.length}</em>
        </h2>

        <h3 style="font-size:1.8rem;margin:15px 0">
          ${score === quizDeck.length
            ? "Perfect archive knowledge."
            : "The museum has more to teach you."}
        </h3>

        <button class="btn primary" id="restartQuiz" type="button">
          Try again ↗
        </button>

      </div>
    `;

    $("#restartQuiz").addEventListener("click", startQuiz);

    return;
  }

  answered = false;

  const item = quizDeck[questionNumber];
  const correctIndex = items.indexOf(item);

  const wrongAnswers = shuffle(
    items.filter(other => other !== item)
  ).slice(0, 3);

  const options = shuffle([item, ...wrongAnswers]);

  game.innerHTML = `

    <div class="game-header">
      <span>QUESTION ${questionNumber + 1} / ${quizDeck.length}</span>
      <span>SCORE: ${score}</span>
    </div>

    <div class="game-progress">
      <div style="width:${(questionNumber / quizDeck.length) * 100}%"></div>
    </div>

    <div class="game-body">

      <div class="game-art">
        ${item.image
          ? `<img src="${escapeHTML(item.image)}" alt="Mystery gadget">`
          : `<div class="artifact-placeholder">?</div>`}
      </div>

      <div class="game-question">

        <p class="section-kicker">IDENTIFY THIS ARTIFACT</p>

        <h3>Can you recognise this forgotten technology?</h3>

        <div class="game-options">

          ${options.map(option => `
            <button type="button" data-choice="${items.indexOf(option)}">
              ${escapeHTML(option.name)}
            </button>
          `).join("")}

        </div>

        <p class="game-feedback" id="feedback" aria-live="polite"></p>

        <div class="game-actions">
          <button type="button" id="hintButton">Reveal a hint</button>
          <button type="button" id="nextQuestion" hidden>Next exhibit →</button>
        </div>

      </div>

    </div>
  `;

  const hintButton = $("#hintButton");

  hintButton.addEventListener("click", () => {
    $("#feedback").textContent = "HINT: " + item.intro;
    hintButton.disabled = true;
  });

  $("#game").querySelectorAll("[data-choice]").forEach(button => {

    button.addEventListener("click", () => {

      if (answered) return;

      answered = true;

      const selected = Number(button.dataset.choice);
      const correct = selected === correctIndex;

      if (correct) score++;

      $("#game").querySelectorAll("[data-choice]").forEach(option => {

        option.disabled = true;

        if (Number(option.dataset.choice) === correctIndex) {
          option.classList.add("correct");
        }

        if (option === button && !correct) {
          option.classList.add("wrong");
        }

      });

      $("#feedback").textContent = correct
        ? "Correct! You remembered this piece of technology."
        : "Not quite. The correct answer was " + item.name + ".";

      hintButton.disabled = true;

      $("#nextQuestion").hidden = false;
    });

  });

  $("#nextQuestion").addEventListener("click", () => {
    questionNumber++;
    renderQuestion();
  });

}


// ==========================================
// 9. THEN AND NOW COMPARISON
// ==========================================

const pairs = [

  {
    old: "Floppy Disk",
    modern: "USB Drive",
    oldText: "A portable magnetic disk. The common 3.5-inch format stored 1.44 MB.",
    modernText: "Flash storage provides far more capacity in a compact device.",
    oldWiki: "Floppy_disk",
    newWiki: "USB_flash_drive"
  },

  {
    old: "Pager",
    modern: "Smartphone",
    oldText: "A small receiver that alerted its owner to incoming messages.",
    modernText: "One connected device can handle calls, messages, navigation and more.",
    oldWiki: "Pager",
    newWiki: "Smartphone"
  },

  {
    old: "Walkman",
    modern: "Music Streaming",
    oldText: "Portable listening using a cassette and a pair of headphones.",
    modernText: "Digital services provide access to huge music libraries.",
    oldWiki: "Walkman",
    newWiki: "Music_streaming"
  },

  {
    old: "Film Camera",
    modern: "Digital Camera",
    oldText: "Photographs were recorded on film and developed later.",
    modernText: "Digital images can be reviewed, stored and shared almost instantly.",
    oldWiki: "Film_camera",
    newWiki: "Digital_camera"
  }

];


async function getComparisonImage(title) {

  try {
    const response = await fetch(
      "https://en.wikipedia.org/api/rest_v1/page/summary/" +
      encodeURIComponent(title)
    );

    if (!response.ok) return null;

    const data = await response.json();

    return data.thumbnail?.source || null;

  } catch {
    return null;
  }

}


let comparisonIndex = 0;
let comparisonRequest = 0;

async function compare(index) {

  comparisonIndex = index;

  const pair = pairs[index];
  const requestNumber = ++comparisonRequest;

  const oldImage = await getComparisonImage(pair.oldWiki);
  const newImage = await getComparisonImage(pair.newWiki);

  // Ignore an older image request if the visitor selected another pair.
  if (requestNumber !== comparisonRequest) return;

  $("#then").innerHTML = `
    <span class="comparison-label">THEN / ${escapeHTML(pair.old)}</span>

    ${oldImage
      ? `<img src="${escapeHTML(oldImage)}" alt="${escapeHTML(pair.old)}" class="comparison-product-image">`
      : ""}

    <h3>${escapeHTML(pair.old)}</h3>
    <p>${escapeHTML(pair.oldText)}</p>
  `;

  $("#now").innerHTML = `
    <span class="comparison-label">NOW / ${escapeHTML(pair.modern)}</span>

    ${newImage
      ? `<img src="${escapeHTML(newImage)}" alt="${escapeHTML(pair.modern)}" class="comparison-product-image">`
      : ""}

    <h3>${escapeHTML(pair.modern)}</h3>
    <p>${escapeHTML(pair.modernText)}</p>
  `;

  updateSlider();
}


$("#pairs").innerHTML = pairs.map((pair, index) => `
  <button
    type="button"
    class="chip ${index === 0 ? "active" : ""}"
    data-pair="${index}"
  >
    ${escapeHTML(pair.old)} → ${escapeHTML(pair.modern)}
  </button>
`).join("");


$("#pairs").addEventListener("click", event => {

  const button = event.target.closest("[data-pair]");

  if (!button) return;

  $("#pairs").querySelectorAll(".chip").forEach(chip => {
    chip.classList.remove("active");
  });

  button.classList.add("active");

  compare(Number(button.dataset.pair));

});


function updateSlider() {

  const value = Number($("#slide").value);

  $("#now").style.clipPath = `inset(0 0 0 ${value}%)`;

  $(".comparison-divider").style.left = value + "%";

}

$("#slide").addEventListener("input", updateSlider);


// ==========================================
// 10. MEMORY WALL
// ==========================================

const STORAGE_KEY = "deadTechMuseumMemories";

let memories = [];

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

  if (Array.isArray(saved)) {
    memories = saved.filter(note =>
      note &&
      typeof note.name === "string" &&
      typeof note.text === "string"
    );
  }

} catch {
  memories = [];
}


function displayMemories() {

  const notes = $("#notes");

  notes.replaceChildren();

  if (memories.length === 0) {

    const empty = document.createElement("p");

    empty.className = "empty-notes";
    empty.textContent =
      "No memories have been pinned yet. Be the first visitor to leave a note.";

    notes.appendChild(empty);

    return;
  }

  memories.forEach(memory => {

    const article = document.createElement("article");

    article.className = "note";

    const text = document.createElement("p");
    text.textContent = memory.text;

    const name = document.createElement("b");
    name.textContent = "— " + memory.name;

    article.append(text, name);

    notes.appendChild(article);

  });

}


$("#memory").addEventListener("input", event => {

  $("#chars").textContent =
    event.target.value.length + " / 200";

});


$("#form").addEventListener("submit", event => {

  event.preventDefault();

  const name = $("#name").value.trim();
  const text = $("#memory").value.trim();

  if (name.length === 0 || text.length < 5) {
    $("#chars").textContent = "Please enter your name and at least 5 characters.";
    return;
  }

  memories.unshift({ name, text });

  // Keep the browser storage small.
  memories = memories.slice(0, 30);

  try {

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(memories)
    );

  } catch {
    $("#chars").textContent =
      "Browser storage is unavailable. Your note could not be saved.";
    return;
  }

  event.target.reset();

  $("#chars").textContent = "0 / 200";

  displayMemories();

});


// ==========================================
// 11. SCROLL EFFECTS
// ==========================================

const navigation = $("#nav");

function updateNavigation() {
  navigation.classList.toggle("solid", window.scrollY > 45);
}

window.addEventListener("scroll", updateNavigation, {
  passive: true
});

updateNavigation();


// Reveal sections when they enter the screen.
const sections = document.querySelectorAll("main section");

if ("IntersectionObserver" in window) {

  const revealObserver = new IntersectionObserver(entries => {

    entries.forEach(entry => {

      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }

    });

  }, { threshold: 0.08 });

  sections.forEach(section => {
    section.classList.add("reveal");
    revealObserver.observe(section);
  });

} else {

  sections.forEach(section => section.classList.add("visible"));

}


// ==========================================
// 12. EXHIBIT COUNTER
// ==========================================

const countElement = $("[data-count]");

function animateCount() {

  let current = 0;
  const target = items.length;

  if (reducedMotion) {
    countElement.textContent = String(target).padStart(2, "0");
    return;
  }

  const timer = setInterval(() => {

    current++;

    countElement.textContent =
      String(current).padStart(2, "0");

    if (current >= target) {
      clearInterval(timer);
    }

  }, 100);

}

if ("IntersectionObserver" in window) {

  const counterObserver = new IntersectionObserver(entries => {

    if (entries[0].isIntersecting) {
      animateCount();
      counterObserver.disconnect();
    }

  });

  counterObserver.observe(countElement);

} else {

  animateCount();

}


// ==========================================
// 13. SILK CLOTH BACKGROUND ANIMATION
// ==========================================

(() => {

  const canvas = $("#silk");
  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  let width = 0;
  let height = 0;
  let animationFrame;
  let time = 0;
  let isVisible = true;

  function resizeCanvas() {

    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);

    width = canvas.clientWidth;
    height = canvas.clientHeight;

    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    drawSilk();
  }


  function drawSilk() {

    ctx.clearRect(0, 0, width, height);

    // Deep wine background.
    const base = ctx.createLinearGradient(0, 0, width, height);

    base.addColorStop(0, "#1d0914");
    base.addColorStop(.45, "#68243e");
    base.addColorStop(.75, "#341321");
    base.addColorStop(1, "#10090d");

    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);

    // Soft museum light.
    const light = ctx.createRadialGradient(
      width * .55,
      height * .35,
      0,
      width * .55,
      height * .35,
      width * .65
    );

    light.addColorStop(0, "#b96a7740");
    light.addColorStop(1, "#15091000");

    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, height);


    // Layered silk-like flowing folds.
    for (let layer = 0; layer < 6; layer++) {

      const baseY = height * (.08 + layer * .15);
      const amplitude = height * (.055 + layer * .008);
      const thickness = height * .24;

      const phase = layer * 1.15;

      const gradient = ctx.createLinearGradient(
        0,
        baseY - amplitude,
        0,
        baseY + thickness
      );

      gradient.addColorStop(0, "#210c18");
      gradient.addColorStop(.19, "#752c49");
      gradient.addColorStop(.34, "#b35a75");
      gradient.addColorStop(.46, "#572036");
      gradient.addColorStop(.67, "#260e1a");
      gradient.addColorStop(.82, "#8a3655");
      gradient.addColorStop(1, "#210b16");

      ctx.beginPath();

      for (let x = 0; x <= width + 10; x += 10) {

        const wave =
          Math.sin(x * .004 + time + phase) * amplitude +
          Math.sin(x * .009 - time * .65 + phase) * amplitude * .27 +
          Math.sin(x * .002 + time * .35) * amplitude * .4;

        const y = baseY + wave;

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

      }

      for (let x = width; x >= 0; x -= 10) {

        const wave =
          Math.sin(x * .004 + time + phase) * amplitude +
          Math.sin(x * .009 - time * .65 + phase) * amplitude * .27 +
          Math.sin(x * .002 + time * .35) * amplitude * .4;

        ctx.lineTo(
          x,
          baseY + wave + thickness
        );

      }

      ctx.closePath();

      ctx.fillStyle = gradient;

      ctx.shadowColor = "#e7a4ba55";
      ctx.shadowBlur = 22;

      ctx.fill();

      ctx.shadowBlur = 0;


      // Shimmering silk highlight.
      ctx.beginPath();

      for (let x = 0; x <= width + 10; x += 10) {

        const wave =
          Math.sin(x * .004 + time + phase) * amplitude +
          Math.sin(x * .009 - time * .65 + phase) * amplitude * .27 +
          Math.sin(x * .002 + time * .35) * amplitude * .4;

        const y = baseY + wave + thickness * .18;

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

      }

      const highlight = ctx.createLinearGradient(
        0,
        0,
        width,
        height
      );

      highlight.addColorStop(0, "#ffffff00");
      highlight.addColorStop(.45, "#ffd5e655");
      highlight.addColorStop(.65, "#ffffff08");
      highlight.addColorStop(1, "#ffffff00");

      ctx.strokeStyle = highlight;
      ctx.lineWidth = 2;
      ctx.stroke();

    }

  }


  function animate() {

    if (!isVisible || document.hidden) {
      animationFrame = null;
      return;
    }

    time += .004;
    drawSilk();

    animationFrame = requestAnimationFrame(animate);

  }


  function startAnimation() {

    if (reducedMotion || animationFrame !== null) return;

    animationFrame = requestAnimationFrame(animate);

  }


  function stopAnimation() {

    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }

  }


  document.addEventListener("visibilitychange", () => {

    if (document.hidden) {
      stopAnimation();
    } else if (isVisible) {
      startAnimation();
    }

  });


  if ("IntersectionObserver" in window) {

    const observer = new IntersectionObserver(entries => {

      isVisible = entries[0].isIntersecting;

      if (isVisible) {
        startAnimation();
      } else {
        stopAnimation();
      }

    });

    observer.observe(canvas);

  }


  window.addEventListener("resize", resizeCanvas);

  resizeCanvas();

  if (!reducedMotion) {
    startAnimation();
  }

})();


// ==========================================
// 14. FLOATING DUST PARTICLES
// ==========================================

(() => {

  if (reducedMotion) return;

  const canvas = $("#dust");
  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  let width = 0;
  let height = 0;

  const particles = Array.from({ length: 65 }, () => ({
    x: Math.random(),
    y: Math.random(),
    radius: Math.random() * 1.8 + .4,
    speed: Math.random() * .12 + .025,
    opacity: Math.random() * .6 + .2
  }));


  function resize() {

    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);

    width = canvas.clientWidth;
    height = canvas.clientHeight;

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  }


  function animateDust() {

    if (!document.hidden) {

      ctx.clearRect(0, 0, width, height);

      particles.forEach(particle => {

        particle.y -= particle.speed * .003;

        if (particle.y < 0) {
          particle.y = 1;
          particle.x = Math.random();
        }

        ctx.beginPath();

        ctx.arc(
          particle.x * width,
          particle.y * height,
          particle.radius,
          0,
          Math.PI * 2
        );

        ctx.fillStyle =
          `rgba(231, 207, 164, ${particle.opacity})`;

        ctx.fill();

      });

    }

    requestAnimationFrame(animateDust);

  }


  window.addEventListener("resize", resize);

  resize();

  animateDust();

})();


// ==========================================
// 15. INITIALISE THE MUSEUM
// ==========================================

renderArchive();
renderTimeline();
startQuiz();
compare(0);
displayMemories();

// Load photographs after the basic website is ready.
loadPhotos();

// ==========================================
// 16. MULTI-SCREEN NAVIGATION
// ==========================================

const screens = [
  $("#top"),
  ...document.querySelectorAll("main section"),
  $("#about")
].filter(Boolean);

screens.forEach(screen => {
  screen.classList.add("screen");
});

function activateScreen(id, updateHistory = true) {

  const target = screens.find(screen => screen.id === id);

  if (!target) return;

  screens.forEach(screen => {
    screen.classList.toggle("active", screen === target);
  });

  // Keep the navbar fixed and update its appearance.
  $("#nav").classList.toggle("solid", id !== "top");

  // Highlight the current navigation link.
  document.querySelectorAll(".nav-links a").forEach(link => {

    const active = link.getAttribute("href") === "#" + id;

    link.classList.toggle("active", active);

    if (active) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }

  });

  // Start each screen at its beginning.
  target.scrollTop = 0;

  // Update the URL without triggering normal anchor scrolling.
  if (updateHistory && location.hash !== "#" + id) {
    history.pushState({ screen: id }, "", "#" + id);
  }

}


// Intercept all internal navigation links.
document.addEventListener("click", event => {

  const link = event.target.closest('a[href^="#"]');

  if (!link) return;

  const id = decodeURIComponent(link.getAttribute("href").slice(1));

  const target = screens.find(screen => screen.id === id);

  if (!target) return;

  event.preventDefault();

  activateScreen(id);

});


// Browser back and forward buttons.
window.addEventListener("popstate", () => {

  const id = location.hash.slice(1) || "top";

  activateScreen(id, false);

});


// Open the correct screen when the website loads.
const initialScreen = location.hash.slice(1);

activateScreen(
  screens.some(screen => screen.id === initialScreen)
    ? initialScreen
    : "top",
  false
);
