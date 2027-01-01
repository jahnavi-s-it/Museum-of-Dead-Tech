// Browser-free verification for the Exhibit Detail modal keyboard
// navigation (issue #2).
//
// Runs script.js against a minimal fake DOM and dispatches synthetic
// keydown events, so no browser, test framework or dependency is required:
//
//   node test/modal-keyboard-navigation.mjs

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const scriptPath = path.join(here, "..", "script.js");

let failures = 0;

function check(label, condition, detail = "") {
  if (condition) {
    console.log(`  PASS  ${label}`);
  } else {
    failures++;
    console.error(`  FAIL  ${label}${detail ? " :: " + detail : ""}`);
  }
}

// ---------------------------------------------------------------------------
// Minimal fake DOM
// ---------------------------------------------------------------------------

class Element {
  constructor(tagName = "DIV") {
    this.tagName = tagName;
    this.id = "";
    this.dataset = {};
    this.children = [];
    this._listeners = {};
    this.innerHTML = "";
    this.textContent = "";
    this.className = "";
    this.value = "";
    this.open = false; // mirrors HTMLDialogElement.open
    this.style = {};
    this.classList = {
      add: () => {},
      remove: () => {},
      toggle: () => false,
      contains: () => false
    };
  }

  addEventListener(type, handler) {
    (this._listeners[type] ||= []).push(handler);
  }

  removeEventListener() {}

  setAttribute() {}

  getAttribute() {
    return null;
  }

  removeAttribute() {}

  appendChild(child) {
    this.children.push(child);
    return child;
  }

  replaceChildren() {
    this.children = [];
  }

  querySelector() {
    return null;
  }

  querySelectorAll() {
    return [];
  }

  closest() {
    return null;
  }

  getContext() {
    return null;
  }

  showModal() {
    this.open = true;
  }

  close() {
    this.open = false;
  }
}

const registry = new Map();

function makeElement(selector) {
  if (registry.has(selector)) return registry.get(selector);

  const tagName =
    selector.includes("search") ||
    selector === "#name" ||
    selector === "#slide"
      ? "INPUT"
      : selector === "#memory"
        ? "TEXTAREA"
        : selector === "#cat" || selector === "#sort"
          ? "SELECT"
          : "DIV";

  const el = new Element(tagName);
  const id = selector.replace(/^#/, "");
  el.id = id;
  registry.set(selector, el);
  return el;
}

const documentListeners = {};

const document = {
  hidden: false,
  listeners: documentListeners,
  addEventListener(type, handler) {
    (documentListeners[type] ||= []).push(handler);
  },
  removeEventListener() {},
  querySelector: selector => makeElement(selector),
  querySelectorAll: () => [],
  createElement: () => new Element(),
  getElementById: id => makeElement("#" + id)
};

const window = {
  matchMedia: () => ({ matches: false }),
  addEventListener() {},
  removeEventListener() {},
  scrollY: 0,
  devicePixelRatio: 1,
  IntersectionObserver: class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
};

const localStorage = {
  _data: {},
  getItem(key) {
    return this._data[key] ?? null;
  },
  setItem(key, value) {
    this._data[key] = String(value);
  },
  removeItem(key) {
    delete this._data[key];
  }
};

const context = {
  document,
  window,
  localStorage,
  HTMLElement: Element,
  console,
  fetch: () => Promise.reject(new Error("offline test")),
  requestAnimationFrame: () => 0,
  cancelAnimationFrame: () => {},
  setInterval: () => 0,
  clearInterval: () => {},
  setTimeout: () => 0,
  clearTimeout: () => {},
  location: { hash: "" },
  history: { pushState: () => {} },
  IntersectionObserver: window.IntersectionObserver,
  matchMedia: window.matchMedia
};

context.window.document = document;
context.globalThis = context;
context.self = context;

vm.createContext(context);
vm.runInContext(fs.readFileSync(scriptPath, "utf8"), context, {
  filename: "script.js"
});

const modal = registry.get("#modal");

function key(keyName, target = document.body ?? makeElement("#body")) {
  const event = {
    key: keyName,
    target,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    }
  };

  for (const handler of documentListeners.keydown || []) {
    handler(event);
  }

  return event;
}

// ---------------------------------------------------------------------------
// Assertions
// ---------------------------------------------------------------------------

console.log("Modal keyboard navigation (issue #2)");

check("modal is present and starts closed", modal.open === false);

// ArrowRight moves to the next exhibit.
context.openExhibit(2);
check("openExhibit(2) marks index 2", modal.dataset.currentIndex === "2");

key("ArrowRight");
check("ArrowRight opens exhibit 3", modal.dataset.currentIndex === "3");

key("ArrowRight");
check("ArrowRight opens exhibit 4", modal.dataset.currentIndex === "4");

// ArrowLeft moves to the previous exhibit.
key("ArrowLeft");
check("ArrowLeft reopens exhibit 3", modal.dataset.currentIndex === "3");

// Cycling wraps at both ends.
context.openExhibit(7); // last exhibit
key("ArrowRight");
check("ArrowRight wraps last -> first", modal.dataset.currentIndex === "0");

key("ArrowLeft");
check("ArrowLeft wraps first -> last", modal.dataset.currentIndex === "7");

// Ignored when the modal is closed.
modal.close();
check("modal is closed before the guard test", modal.open === false);

const beforeClosed = modal.dataset.currentIndex;
key("ArrowRight");
check("ArrowRight does nothing while the modal is closed",
  modal.dataset.currentIndex === beforeClosed);

// Ignored when focus is inside a form field.
context.openExhibit(1);
const beforeInput = modal.dataset.currentIndex;
key("ArrowRight", makeElement("#search"));
check("ArrowRight does nothing when focus is in an input",
  modal.dataset.currentIndex === beforeInput);

key("ArrowLeft", makeElement("#memory"));
check("ArrowLeft does nothing when focus is in a textarea",
  modal.dataset.currentIndex === beforeInput);

// Unrelated keys are ignored.
key("ArrowUp");
check("ArrowUp does not change the exhibit",
  modal.dataset.currentIndex === beforeInput);

// Handled keys prevent the default scroll behaviour.
const prevented = key("ArrowRight");
check("ArrowRight prevents the default action", prevented.defaultPrevented);

console.log(
  failures === 0
    ? "\nAll checks passed."
    : `\n${failures} check(s) failed.`
);

process.exit(failures === 0 ? 0 : 1);
