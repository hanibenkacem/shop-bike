import API from "../api/axios";

// Tracks every request that changes the database (not GET)
const WRITE_METHODS = ["post", "put", "patch", "delete"];

const tasks = new Map(); // id -> { value: 0..1, uploading, weight }
const listeners = new Set();
let state = { visible: false, percent: 0 };
let nextId = 0;
let total = 0; // weight of all started requests
let done = 0; // weight of finished requests
let planned = 0; // expected weight of the open batches
let batches = 0;
let running = false;
let failed = false;
let ticker;
let hideTimer;

const emit = (next) => {
  state = next;
  listeners.forEach((listener) => listener());
};

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getProgress = () => state;

const refresh = () => {
  let sum = done;
  tasks.forEach((task) => (sum += task.value * task.weight));
  // never let the bar move backwards
  const percent = Math.max(state.percent, Math.round((sum / Math.max(total, planned, 1)) * 100));
  emit({ visible: true, percent: Math.min(percent, 99) });
};

// while waiting for the server, creep slowly toward 90%
const tick = () => {
  tasks.forEach((task) => {
    if (!task.uploading && task.value < 0.9) task.value += (0.9 - task.value) * 0.08;
  });
  refresh();
};

const open = () => {
  if (running) return;
  running = true;
  clearTimeout(hideTimer);
  total = done = planned = 0;
  failed = false;
  state = { visible: true, percent: 0 };
  ticker = setInterval(tick, 200);
};

const close = () => {
  if (!running || tasks.size > 0 || batches > 0) return;
  running = false;
  clearInterval(ticker);
  if (failed) return emit({ visible: false, percent: 0 }); // showError takes over
  emit({ visible: true, percent: 100 });
  hideTimer = setTimeout(() => emit({ visible: false, percent: 0 }), 500);
};

// file uploads take much longer, so they get a bigger share of the bar
const weightOf = (uploading) => (uploading ? 5 : 1);

const start = (uploading) => {
  open();
  const id = ++nextId;
  const weight = weightOf(uploading);
  tasks.set(id, { value: 0.05, uploading, weight });
  total += weight;
  refresh();
  return id;
};

const finish = (id, ok) => {
  const task = tasks.get(id);
  if (!task) return;
  tasks.delete(id);
  done += task.weight;
  if (!ok) failed = true;
  refresh();
  close();
};

/**
 * Keeps ONE bar open across several requests sent one after another.
 * Returns a function to call when they are all finished.
 */
export const beginBatch = ({ uploads = 0, others = 0 }) => {
  open();
  batches += 1;
  planned += uploads * weightOf(true) + others * weightOf(false);
  refresh();

  return () => {
    batches -= 1;
    close();
  };
};

API.interceptors.request.use((config) => {
  if (!WRITE_METHODS.includes(config.method)) return config;

  const id = start(config.data instanceof FormData);
  config.progressId = id;

  const previous = config.onUploadProgress;
  config.onUploadProgress = (event) => {
    previous?.(event);
    const task = tasks.get(id);
    if (!task) return;
    const ratio = event.total ? event.loaded / event.total : 1;
    // the upload fills up to 80%, the server's work does the rest
    task.value = Math.max(task.value, ratio * 0.8);
    if (ratio >= 1) task.uploading = false;
    refresh();
  };

  return config;
});

API.interceptors.response.use(
  (response) => {
    finish(response.config.progressId, true);
    return response;
  },
  (error) => {
    finish(error.config?.progressId, false);
    return Promise.reject(error);
  }
);