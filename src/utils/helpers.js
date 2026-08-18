// ============================================
// TOGO Utility — Helpers
// ============================================

import { supabase } from '../data/supabaseClient.js';

export function $(selector, parent = document) {
  return parent.querySelector(selector);
}

export function $$(selector, parent = document) {
  return [...parent.querySelectorAll(selector)];
}

export function html(strings, ...values) {
  return strings.reduce((result, str, i) => result + str + (values[i] ?? ''), '');
}

export function createElement(tag, attrs = {}, children = []) {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([key, val]) => {
    if (key === 'className') el.className = val;
    else if (key === 'innerHTML') el.innerHTML = val;
    else if (key.startsWith('on')) el.addEventListener(key.slice(2).toLowerCase(), val);
    else el.setAttribute(key, val);
  });
  children.forEach(child => {
    if (typeof child === 'string') el.appendChild(document.createTextNode(child));
    else if (child) el.appendChild(child);
  });
  return el;
}

export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function sanitize(str) {
  const el = document.createElement('div');
  el.textContent = str;
  return el.innerHTML;
}

export function animateValue(element, start, end, duration = 600) {
  const range = end - start;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = Math.round(start + range * eased);

    if (element) {
      element.textContent = current.toLocaleString('en-IN');
    }

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

export function generateProductPlaceholder(name) {
  // Generate a nice gradient placeholder based on product name
  const colors = [
    ['#E8F1F8', '#84B3CE'],
    ['#FBF8F3', '#F5EFE6'],
    ['#E8F1F8', '#16587B'],
    ['#F5EFE6', '#84B3CE'],
  ];
  const idx = name.split('').reduce((sum, c) => sum + c.charCodeAt(0), 0) % colors.length;
  return colors[idx];
}

// Download helper
export function downloadFile(content, filename, type = 'text/plain') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// File read helper
export function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

// File read as data URL (for images)
export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Upload file to Supabase Storage
export async function uploadImageToSupabase(file) {
  const fileExt = file.name.split('.').pop();
  const filePath = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
  
  const { error } = await supabase.storage.from('togo-images').upload(filePath, file, {
    cacheControl: '3600',
    upsert: false
  });
  
  if (error) {
    console.error('Supabase Upload Error:', error);
    throw error;
  }
  
  const { data } = supabase.storage.from('togo-images').getPublicUrl(filePath);
  return data.publicUrl;
}
