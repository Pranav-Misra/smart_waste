// ─────────────────────────────────────────────────────────────────────────────
// wasteClassifier.js  –  Custom TF.js waste classifier with MobileNet fallback
// ─────────────────────────────────────────────────────────────────────────────
import * as tf from '@tensorflow/tfjs';
import * as mobilenet from '@tensorflow-models/mobilenet';
import { WASTE_CATEGORIES, labelToCategory } from './wasteData.js';

const CUSTOM_MODEL_URL = '/waste_model/model.json';
const LABELS_URL       = '/waste_model/labels.json';
const IMG_SIZE         = 224;

let model       = null;   // custom model (tf.LayersModel or tf.GraphModel)
let mobileNet   = null;   // fallback
let classLabels = null;   // string[] from labels.json
let modelType   = null;   // 'custom' | 'mobilenet'
let loading     = false;

// ── Try loading the custom model ─────────────────────────────────────────────
async function loadCustomModel() {
  try {
    const [m, resp] = await Promise.all([
      tf.loadLayersModel(CUSTOM_MODEL_URL),
      fetch(LABELS_URL),
    ]);
    const json = await resp.json();
    // labels.json can be { classes: [...] } or just [...]
    classLabels = Array.isArray(json) ? json : (json.classes || json.classToIndex ? Object.keys(json.classToIndex) : null);
    if (!classLabels) throw new Error('Bad labels.json format');
    model     = m;
    modelType = 'custom';
    console.log('[Classifier] Custom model loaded ✅', classLabels);
    return true;
  } catch (e) {
    console.warn('[Classifier] Custom model unavailable, falling back to MobileNet:', e.message);
    return false;
  }
}

// ── Public: load whichever model is available ─────────────────────────────────
export async function loadModel(onProgress) {
  if (model || mobileNet) return { type: modelType };
  if (loading) {
    await new Promise(r => {
      const t = setInterval(() => { if (!loading) { clearInterval(t); r(); } }, 200);
    });
    return { type: modelType };
  }
  loading = true;
  onProgress?.('loading');

  const ok = await loadCustomModel();
  if (!ok) {
    mobileNet = await mobilenet.load({ version: 2, alpha: 1.0 });
    modelType = 'mobilenet';
    console.log('[Classifier] MobileNet fallback loaded ✅');
  }

  loading = false;
  onProgress?.('ready');
  return { type: modelType };
}

// ── Pre-process image for custom model ────────────────────────────────────────
function preprocessForCustom(element) {
  return tf.tidy(() => {
    let tensor = tf.browser.fromPixels(element);
    tensor = tf.image.resizeBilinear(tensor, [IMG_SIZE, IMG_SIZE]);
    tensor = tf.cast(tensor, 'float32').div(255.0);  // [0,1] for EfficientNet
    return tensor.expandDims(0);
  });
}

// ── Custom model inference ─────────────────────────────────────────────────────
async function classifyWithCustom(element) {
  const input  = preprocessForCustom(element);
  const output = model.predict(input);
  const probs  = await output.data();
  tf.dispose([input, output]);

  const sorted = Array.from(probs)
    .map((p, i) => ({ label: classLabels[i], prob: p }))
    .sort((a, b) => b.prob - a.prob);

  const top      = sorted[0];
  const category = top.label;          // label IS the category (Plastic, Glass…)
  const data     = WASTE_CATEGORIES[category] || WASTE_CATEGORIES['Other'];
  const confidence = Math.round(top.prob * 100);

  return {
    category,
    data,
    confidence,
    rawLabel: top.label,
    allPredictions: sorted.map(p => ({
      label: p.label,
      prob: Math.round(p.prob * 100),
      cat: p.label,
    })),
    lowConfidence: confidence < 50,
    modelType: 'custom',
  };
}

// ── MobileNet fallback inference ──────────────────────────────────────────────
async function classifyWithMobileNet(element) {
  const predictions = await mobileNet.classify(element, 10);
  if (!predictions?.length) return null;

  let matchedCat  = null;
  let matchedPred = predictions[0];

  for (const p of predictions) {
    const cat = labelToCategory(p.className);
    if (cat && cat !== 'Other') {
      matchedCat  = cat;
      matchedPred = p;
      break;
    }
  }
  if (!matchedCat) {
    matchedCat  = labelToCategory(predictions[0].className) || 'Other';
    matchedPred = predictions[0];
  }

  const confidence = Math.round(matchedPred.probability * 100);
  const data       = WASTE_CATEGORIES[matchedCat];

  return {
    category: matchedCat,
    data,
    confidence,
    rawLabel: matchedPred.className,
    allPredictions: predictions.map(p => ({
      label: p.className,
      prob: Math.round(p.probability * 100),
      cat: labelToCategory(p.className) || 'Other',
    })),
    lowConfidence: confidence < 40,
    modelType: 'mobilenet',
  };
}

// ── Public: classify a canvas/video/image element ─────────────────────────────
export async function classifyFrame(element) {
  if (!model && !mobileNet) throw new Error('Model not loaded');
  if (model) return classifyWithCustom(element);
  return classifyWithMobileNet(element);
}

// ── Public: which model is active ─────────────────────────────────────────────
export function getModelType() { return modelType; }
