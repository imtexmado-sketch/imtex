const images = Array.from({ length: 13 }, (_, i) => `img/${i + 1}.jpg`);
const reel = document.getElementById('reel');
const layers = [document.getElementById('bgA'), document.getElementById('bgB')];
let front = 0, current = -1, paused = false;

const logoDialog = document.getElementById('logoDialog');
const logoPreview = document.getElementById('logoPreview');
const logoToggle = document.getElementById('logoToggle');
const logoViewport = document.getElementById('logoViewport');
const logoZoomControls = document.getElementById('logoZoomControls');
const logoZoomButton = document.getElementById('logoZoomButton');
const logoZoomReset = document.getElementById('logoZoomReset');
const logoZoom = document.getElementById('logoZoom');
const logoZoomValue = document.getElementById('logoZoomValue');
let showingLogo2 = false;
let zoomLevel = 1;
let panX = 0;
let panY = 0;
let logoDrag;
let logoCloseTimer;

function updateLogoTransform() {
  const maxPanX = logoViewport.clientWidth * (zoomLevel - 1) / 2;
  const maxPanY = logoViewport.clientHeight * (zoomLevel - 1) / 2;
  panX = Math.max(-maxPanX, Math.min(maxPanX, panX));
  panY = Math.max(-maxPanY, Math.min(maxPanY, panY));
  logoPreview.style.setProperty('--logo-zoom', zoomLevel);
  logoPreview.style.setProperty('--logo-pan-x', `${panX}px`);
  logoPreview.style.setProperty('--logo-pan-y', `${panY}px`);
  logoZoomValue.value = `${zoomLevel.toFixed(1)}×`;
  logoZoomButton.disabled = zoomLevel >= Number(logoZoom.max);
  logoZoomReset.disabled = zoomLevel <= Number(logoZoom.min);
}

function resetLogoZoom() {
  zoomLevel = 1;
  panX = 0;
  panY = 0;
  logoDrag = null;
  logoZoom.value = '1';
  logoViewport.classList.remove('is-zoomed', 'is-dragging');
  updateLogoTransform();
}

function closeLogoDialog() {
  if (!logoDialog.open || logoDialog.classList.contains('closing')) return;
  logoDialog.classList.add('closing');
  logoCloseTimer = setTimeout(() => {
    logoDialog.close();
    logoDialog.classList.remove('closing');
  }, 220);
}

document.getElementById('logoOpen').addEventListener('click', () => {
  clearTimeout(logoCloseTimer);
  logoDialog.classList.remove('closing');
  showingLogo2 = false;
  logoPreview.src = 'img/logo1.jpeg';
  logoPreview.alt = 'Logo 1 de IMTEX';
  logoPreview.classList.remove('logo-visible', 'switching', 'zoomed');
  logoToggle.textContent = 'Ver propuesta';
  logoZoomControls.hidden = true;
  resetLogoZoom();
  logoDialog.showModal();
  requestAnimationFrame(() => logoPreview.classList.add('logo-visible'));
  document.getElementById('logoClose').focus();
});
logoToggle.addEventListener('click', () => {
  showingLogo2 = !showingLogo2;
  logoPreview.classList.add('switching');
  setTimeout(() => {
    logoPreview.src = showingLogo2 ? 'img/logo2.jpeg' : 'img/logo1.jpeg';
    logoPreview.alt = `Logo ${showingLogo2 ? '2' : '1'} de IMTEX`;
    logoToggle.textContent = showingLogo2 ? 'Volver' : 'Ver propuesta';
    logoZoomControls.hidden = !showingLogo2;
    resetLogoZoom();
    logoPreview.classList.remove('switching');
    logoPreview.classList.remove('logo-visible');
    requestAnimationFrame(() => logoPreview.classList.add('logo-visible'));
  }, 180);
});
logoZoom.addEventListener('input', () => {
  zoomLevel = Number(logoZoom.value);
  logoViewport.classList.toggle('is-zoomed', zoomLevel > 1);
  updateLogoTransform();
});
logoZoomButton.addEventListener('click', () => {
  zoomLevel = Math.min(Number(logoZoom.max), Math.round((zoomLevel + 0.5) * 10) / 10);
  logoZoom.value = String(zoomLevel);
  logoViewport.classList.toggle('is-zoomed', zoomLevel > 1);
  updateLogoTransform();
});
logoZoomReset.addEventListener('click', resetLogoZoom);
logoViewport.addEventListener('wheel', event => {
  if (!showingLogo2) return;
  event.preventDefault();

  const minZoom = Number(logoZoom.min);
  const maxZoom = Number(logoZoom.max);
  const nextZoom = Math.max(minZoom, Math.min(maxZoom, Math.round(zoomLevel * Math.exp(-event.deltaY * 0.0015) * 10) / 10));
  if (nextZoom === zoomLevel) return;

  const bounds = logoViewport.getBoundingClientRect();
  const pointerX = event.clientX - bounds.left - bounds.width / 2;
  const pointerY = event.clientY - bounds.top - bounds.height / 2;
  const zoomRatio = nextZoom / zoomLevel;
  panX += (pointerX - panX) * (1 - zoomRatio);
  panY += (pointerY - panY) * (1 - zoomRatio);
  zoomLevel = nextZoom;
  logoZoom.value = String(zoomLevel);
  logoViewport.classList.toggle('is-zoomed', zoomLevel > 1);
  updateLogoTransform();
}, { passive: false });
logoViewport.addEventListener('pointerdown', event => {
  if (!showingLogo2 || zoomLevel <= 1 || event.button !== 0) return;
  event.preventDefault();
  logoViewport.setPointerCapture(event.pointerId);
  logoDrag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, panX, panY };
  logoViewport.classList.add('is-dragging');
});
logoViewport.addEventListener('pointermove', event => {
  if (!logoDrag || logoDrag.pointerId !== event.pointerId) return;
  panX = logoDrag.panX + event.clientX - logoDrag.x;
  panY = logoDrag.panY + event.clientY - logoDrag.y;
  updateLogoTransform();
});
function endLogoDrag() {
  logoDrag = null;
  logoViewport.classList.remove('is-dragging');
}
logoViewport.addEventListener('pointerup', endLogoDrag);
logoViewport.addEventListener('pointercancel', endLogoDrag);
logoViewport.addEventListener('lostpointercapture', endLogoDrag);
document.getElementById('logoClose').addEventListener('click', closeLogoDialog);
document.getElementById('adminOpen').addEventListener('click', () => {
  window.location.assign('admin.html');
});
logoDialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeLogoDialog();
});
logoDialog.addEventListener('click', event => {
  if (event.target === logoDialog) closeLogoDialog();
});

const mapsForm = document.getElementById('mapsForm');
const mapsResult = document.getElementById('mapsResult');
const mapsCost = document.getElementById('mapsCost');
const mapsSubmit = mapsForm.querySelector('button[type="submit"]');
const origin = { latitude: 19.314332, longitude: -98.1871709 };

function extractMapCoordinates(value) {
  const input = value.trim();
  const coordinatesPattern = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;
  let match = input.match(coordinatesPattern);
  let latitude, longitude;

  if (match) {
    latitude = Number(match[1]);
    longitude = Number(match[2]);
  } else {
    let url;
    try {
      url = new URL(input);
    } catch {
      throw new Error('Pega un enlace de Google Maps o coordenadas en formato latitud, longitud.');
    }

    const hostname = url.hostname.toLowerCase();
    if (hostname === 'maps.app.goo.gl' || hostname === 'goo.gl') {
      throw new Error('Los enlaces cortos no se pueden leer aquí. Ábrelos en Google Maps y copia el enlace completo.');
    }
    if (hostname !== 'google.com' && !hostname.endsWith('.google.com')) {
      throw new Error('Usa un enlace de Google Maps o escribe las coordenadas.');
    }

    match = url.href.match(/@(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/)
      || url.href.match(/!3d(-?\d{1,2}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/);

    if (!match) {
      const location = ['query', 'q', 'll', 'destination']
        .map(key => url.searchParams.get(key))
        .find(Boolean);
      match = location && location.match(coordinatesPattern);
    }

    if (!match) {
      throw new Error('No encontré coordenadas en el enlace. Comparte una ubicación de Maps con coordenadas o ingrésalas manualmente.');
    }
    latitude = Number(match[1]);
    longitude = Number(match[2]);
  }

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error('Las coordenadas no son válidas. Revisa la latitud y la longitud.');
  }
  return { latitude, longitude };
}

async function resolveMapCoordinates(value) {
  const input = value.trim();
  let url;
  try {
    url = new URL(input);
  } catch {
    return extractMapCoordinates(input);
  }

  const hostname = url.hostname.toLowerCase();
  if (hostname !== 'maps.app.goo.gl' && hostname !== 'goo.gl') {
    return extractMapCoordinates(input);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  let response;
  try {
    response = await fetch(`https://unshorten.me/json/${encodeURIComponent(input)}`, {
      signal: controller.signal
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('El resolvedor tardó demasiado. Inténtalo de nuevo o pega las coordenadas.');
    }
    if (error instanceof TypeError) {
      throw new Error('No se pudo conectar con el resolvedor de enlaces cortos. Inténtalo de nuevo.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new Error('El servicio para expandir el enlace corto no está disponible.');
  }

  const linkData = await response.json();
  if (!linkData.success || typeof linkData.resolved_url !== 'string') {
    throw new Error('No se pudo expandir el enlace corto. Prueba con otro enlace o pega las coordenadas.');
  }
  return extractMapCoordinates(linkData.resolved_url);
}

mapsForm.addEventListener('submit', async event => {
  event.preventDefault();
  mapsResult.classList.remove('error');
  mapsCost.hidden = true;

  mapsSubmit.disabled = true;
  mapsSubmit.textContent = 'Calculando…';
  mapsResult.textContent = 'Resolviendo ubicación y calculando la ruta…';

  try {
    const destination = await resolveMapCoordinates(document.getElementById('mapsLocation').value);
    const routeUrl = new URL(
      `https://router.project-osrm.org/route/v1/driving/${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}`
    );
    routeUrl.searchParams.set('overview', 'false');

    const response = await fetch(routeUrl);
    if (!response.ok) throw new Error('El servicio de rutas no está disponible en este momento.');

    const routeData = await response.json();
    if (routeData.code !== 'Ok' || !routeData.routes || routeData.routes.length === 0) {
      throw new Error('No se encontró una ruta en carretera entre estas ubicaciones.');
    }

    const distanceKm = routeData.routes[0].distance / 1000;
    const formattedDistance = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 1 }).format(distanceKm);
    mapsResult.textContent = `Distancia estimada por carretera: ${formattedDistance} km.`;
    mapsCost.hidden = false;
  } catch (error) {
    mapsResult.classList.add('error');
    mapsResult.textContent = error instanceof TypeError
      ? 'No se pudo conectar con el servicio de rutas. Revisa tu conexión e inténtalo de nuevo.'
      : error.message || 'No se pudo consultar la ruta. Inténtalo de nuevo.';
  } finally {
    mapsSubmit.disabled = false;
    mapsSubmit.textContent = 'Calcular distancia';
  }
});

const thumbs = images.map((src, i) => {
  const t = document.createElement('div');
  t.className = 'thumb';
  t.innerHTML = `<img src="${src}" alt="Imagen ${i + 1}" loading="lazy">`;
  t.addEventListener('click', () => { goTo(i); });
  reel.appendChild(t);
  return t;
});

function setBackground(i) {
  if (i === current) return;
  current = i;
  thumbs.forEach((t, k) => t.classList.toggle('active', k === i));
  const next = layers[1 - front];
  next.style.backgroundImage = `url("${images[i]}")`;
  next.classList.add('on');
  layers[front].classList.remove('on');
  front = 1 - front;
}

function centerThumb(i, smooth = true) {
  const t = thumbs[i];
  reel.scrollTo({ left: t.offsetLeft - (reel.clientWidth - t.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto' });
}

function goTo(i) {
  i = (i + images.length) % images.length;
  setBackground(i);
  centerThumb(i);
}

// Al desplazar el carrete manualmente, la imagen centrada define el fondo
let scrollTimer;
reel.addEventListener('scroll', () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    const mid = reel.scrollLeft + reel.clientWidth / 2;
    let best = 0, dist = Infinity;
    thumbs.forEach((t, k) => {
      const d = Math.abs(t.offsetLeft + t.offsetWidth / 2 - mid);
      if (d < dist) { dist = d; best = k; }
    });
    setBackground(best);
  }, 80);
});

document.getElementById('prev').onclick = () => goTo(current - 1);
document.getElementById('next').onclick = () => goTo(current + 1);

const wrap = document.querySelector('.reel-wrap');
wrap.addEventListener('mouseenter', () => paused = true);
wrap.addEventListener('mouseleave', () => paused = false);
setInterval(() => { if (!paused && !document.hidden) goTo(current + 1); }, 4000);

setBackground(0);
centerThumb(0, false);
