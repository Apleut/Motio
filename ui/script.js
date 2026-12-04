document.getElementById('faceTracking').addEventListener('change', (e) => {
  if (window.pywebview) {
    window.pywebview.api.update_setting('face_tracking', e.target.checked);
  }
});

function setupSlider(id, valueId, key, decimals = 2) {
  const el = document.getElementById(id);
  const valueEl = document.getElementById(valueId);
  el.addEventListener('input', () => {
    const val = parseFloat(el.value);
    valueEl.textContent = val.toFixed(decimals);
    if (window.pywebview) {
      window.pywebview.api.update_setting(key, val);
    }
  });
}

setupSlider('zoomMargin', 'zoomMarginValue', 'zoom_margin');
setupSlider('smoothing', 'smoothingValue', 'tracking_smoothing_alpha');

document.getElementById('resetBtn').addEventListener('click', () => {
  if (window.pywebview) {
    window.pywebview.api.reset_settings().then(applySettings);
  }
});

document.getElementById('cameraSelect').addEventListener('change', (e) => {
  if (window.pywebview) {
    window.pywebview.api.set_camera_device(parseInt(e.target.value, 10));
  }
});

function populateCameraList(devices) {
  const select = document.getElementById('cameraSelect');
  select.innerHTML = '';
  devices.forEach((d) => {
    const opt = document.createElement('option');
    opt.value = d.index;
    opt.textContent = d.name || `Camera ${d.index}`;
    select.appendChild(opt);
  });
}

function applySettings(settings) {
  document.getElementById('faceTracking').checked = settings.face_tracking;

  const zoomMargin = document.getElementById('zoomMargin');
  zoomMargin.value = settings.zoom_margin;
  document.getElementById('zoomMarginValue').textContent = settings.zoom_margin.toFixed(2);

  const smoothing = document.getElementById('smoothing');
  smoothing.value = settings.tracking_smoothing_alpha;
  document.getElementById('smoothingValue').textContent =
    settings.tracking_smoothing_alpha.toFixed(2);

  if (settings.camera_device !== undefined) {
    document.getElementById('cameraSelect').value = settings.camera_device;
  }
}


function updateVirtualCamStatus(status) {
  const el = document.getElementById('virtualCamStatus');
  if (!el) return;

  if (status.ok) {
    el.textContent = '';
    el.classList.remove('status--error');
  } else {
    el.textContent = status.error;
    el.classList.add('status--error');
  }
}

function showStartupError(message) {
  const spinner = document.querySelector('.preview__spinner');
  document.getElementById('loadingMessage').textContent = message;
  spinner.hidden = true;
  document.getElementById('loading').classList.add('preview__loading--error');
}

function waitForBackend() {
  fetch('/status')
    .then((response) => response.json())
    .then((status) => {
      if (status.error) {
        showStartupError(`Camera startup failed: ${status.error}`);
        return;
      }

      if (!status.ready) {
        window.setTimeout(waitForBackend, 250);
        return;
      }

      document.getElementById('preview').src = '/stream';
      document.getElementById('loading').hidden = true;
      window.pywebview.api.list_cameras().then(populateCameraList);
    })
    .catch((error) => {
      showStartupError(`Unable to check startup status: ${error.message}`);
    });
}

function startBackend() {
  fetch('/initialize', { method: 'POST' })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Backend startup request failed (${response.status})`);
      }
      waitForBackend();
    })
    .catch((error) => {
      showStartupError(`Unable to start camera backend: ${error.message}`);
    });
}

window.addEventListener('pywebviewready', () => {
  window.pywebview.api.get_settings().then(applySettings);
  startBackend();
});
