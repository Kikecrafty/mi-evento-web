(() => {
  'use strict';
  const d = INVITACION;
  const $ = (s) => document.querySelector(s);
  const textFor = (selector, value) => document.querySelectorAll(selector).forEach((node) => { node.textContent = value || ''; });

  textFor('[data-nombres]', d.nombres);
  textFor('[data-apellidos]', d.apellidos);
  textFor('[data-mensaje]', d.mensaje);
  textFor('[data-fecha]', d.fechaCompleta);
  textFor('[data-fecha-corta]', d.fechaCorta);
  textFor('[data-hora]', d.hora);
  textFor('[data-lugar]', d.lugar);
  textFor('[data-direccion]', d.direccion);
  textFor('[data-despedida]', d.despedida);
  document.title = `Mis XV años · ${d.nombres}`;

  const map = $('#enlace-mapa');
  if (d.mapa) map.href = d.mapa;
  else map.hidden = true;
  const whatsapp = $('#enlace-whatsapp');
  if (d.whatsapp) whatsapp.href = `https://wa.me/${d.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(d.mensajeWhatsApp || '')}`;
  else whatsapp.hidden = true;

  const adicionales = $('#detalles-extra');
  if (Array.isArray(d.detallesAdicionales) && d.detallesAdicionales.length) {
    d.detallesAdicionales.forEach((item) => {
      if (!item.titulo || !item.texto) return;
      const block = document.createElement('div');
      block.className = 'detalle-extra';
      const heading = document.createElement('h3'); heading.textContent = item.titulo;
      const paragraph = document.createElement('p'); paragraph.textContent = item.texto;
      block.append(heading, paragraph); adicionales.append(block);
    });
    adicionales.hidden = !adicionales.children.length;
  }

  const gate = $('#entrada');
  const main = $('#invitacion');
  const sobre = $('#sobre');
  const musicButton = $('#musica-control');
  const audio = $('#musica-audio');
  const updateMusicButton = (playing) => {
    if (!musicButton) return;
    musicButton.setAttribute('aria-pressed', String(playing));
    const label = playing ? 'Apagar música' : 'Activar música';
    musicButton.setAttribute('aria-label', label);
    musicButton.title = label;
    musicButton.innerHTML = '<span aria-hidden="true">♫</span>';
  };

  if (d.musica && audio && musicButton) {
    audio.src = d.musica;
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0.34;
    updateMusicButton(false);
    musicButton.hidden = true;
    musicButton.addEventListener('click', async () => {
      if (audio.paused) {
        try { await audio.play(); updateMusicButton(true); }
        catch (_) { updateMusicButton(false); }
      } else {
        audio.pause();
        updateMusicButton(false);
      }
    });
    audio.addEventListener('play', () => updateMusicButton(true));
    audio.addEventListener('pause', () => updateMusicButton(false));
    audio.addEventListener('error', () => updateMusicButton(false));
  }

  if (gate && main && sobre) {
    main.inert = true;
    document.body.classList.add('bloqueado');
    let opening = false;
    const openInvitation = () => {
      if (opening) return;
      opening = true;
      sobre.setAttribute('aria-expanded', 'true');
      sobre.setAttribute('aria-disabled', 'true');
      sobre.classList.add('abierto');
      gate.classList.add('saliendo');

      // El audio.play() se solicita dentro del toque del sobre, para que iOS y Android permitan iniciarlo.
      if (d.musica && audio && musicButton) {
        musicButton.hidden = false;
        try {
          const attempt = audio.play();
          if (attempt && typeof attempt.then === 'function') {
            attempt.then(() => updateMusicButton(true)).catch(() => updateMusicButton(false));
          } else {
            updateMusicButton(true);
          }
        } catch (_) {
          updateMusicButton(false);
        }
      }

      const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 1450;
      window.setTimeout(() => {
        gate.hidden = true;
        main.hidden = false;
        main.inert = false;
        main.removeAttribute('aria-hidden');
        document.body.classList.remove('bloqueado');
        document.body.classList.add('invitacion-abierta');
        window.scrollTo(0, 0);
        main.focus({ preventScroll: true });
        activarEncantoFloral();
      }, delay);
    };
    sobre.addEventListener('click', openInvitation);
    sobre.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openInvitation();
      }
    });
  }

  const countdown = $('#reloj');
  const finished = $('#cuenta-fin');
  const target = Date.parse(d.fechaISO);
  if (Number.isFinite(target)) {
    let timer;
    const updateCountdown = () => {
      const remaining = Math.max(0, target - Date.now());
      const seconds = Math.floor(remaining / 1000);
      const values = [Math.floor(seconds / 86400), Math.floor((seconds % 86400) / 3600), Math.floor((seconds % 3600) / 60), seconds % 60];
      ['dias', 'horas', 'minutos', 'segundos'].forEach((id, i) => { $('#' + id).textContent = String(values[i]).padStart(2, '0'); });
      if (remaining === 0) { countdown.hidden = true; finished.hidden = false; if (timer) clearInterval(timer); }
    };
    updateCountdown();
    if (Date.now() < target) timer = setInterval(updateCountdown, 1000);
  } else {
    countdown.hidden = true;
  }

  const photos = Array.isArray(d.fotos) ? d.fotos : [];
  const gallery = $('#galeria-grid');
  const viewer = $('#visor');
  const viewerImage = $('#visor-imagen');
  const closer = $('#visor-cerrar');
  if (photos[1]) { $('#retrato').src = photos[1].src; $('#retrato').alt = photos[1].alt || ''; }
  photos.forEach((photo, i) => {
    if (!photo.src) return;
    const button = document.createElement('button');
    button.className = 'foto'; button.type = 'button'; button.setAttribute('aria-label', `Ampliar fotografía ${i + 1}: ${photo.alt || ''}`);
    const img = document.createElement('img');
    img.src = photo.src; img.alt = photo.alt || ''; img.loading = 'lazy'; img.decoding = 'async';
    button.append(img); gallery.append(button);
    button.addEventListener('click', () => {
      viewerImage.src = photo.src;
      viewerImage.alt = photo.alt || '';
      if (typeof viewer.showModal === 'function') viewer.showModal();
      else viewer.setAttribute('open', '');
    });
  });
  const closeViewer = () => typeof viewer.close === 'function' ? viewer.close() : viewer.removeAttribute('open');
  closer.addEventListener('click', closeViewer);
  viewer.addEventListener('click', (event) => { if (event.target === viewer) closeViewer(); });
  if (!gallery.children.length) gallery.closest('section').hidden = true;

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('movimiento-listo');
    const observer = new IntersectionObserver((entries, self) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); self.unobserve(entry.target); }
    }), { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
    document.querySelectorAll('.revelar').forEach((node) => observer.observe(node));
  }

  function activarEncantoFloral() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelector('.encanto-floral')) return;
    const layer = document.createElement('div');
    layer.className = 'encanto-floral';
    layer.setAttribute('aria-hidden', 'true');

    const flores = [
      "<svg viewBox=\"0 0 32 32\" focusable=\"false\"><g fill=\"#d7c7e9\" stroke=\"#937cad\" stroke-width=\".55\"><ellipse cx=\"16\" cy=\"8\" rx=\"5.1\" ry=\"9\" transform=\"rotate(0 16 16)\"/><ellipse cx=\"16\" cy=\"8\" rx=\"5.1\" ry=\"9\" transform=\"rotate(60 16 16)\"/><ellipse cx=\"16\" cy=\"8\" rx=\"5.1\" ry=\"9\" transform=\"rotate(120 16 16)\"/><ellipse cx=\"16\" cy=\"8\" rx=\"5.1\" ry=\"9\" transform=\"rotate(180 16 16)\"/><ellipse cx=\"16\" cy=\"8\" rx=\"5.1\" ry=\"9\" transform=\"rotate(240 16 16)\"/><ellipse cx=\"16\" cy=\"8\" rx=\"5.1\" ry=\"9\" transform=\"rotate(300 16 16)\"/></g><g fill=\"#f1eafb\" stroke=\"#9f89b8\" stroke-width=\".45\"><ellipse cx=\"16\" cy=\"11\" rx=\"3.1\" ry=\"5.4\" transform=\"rotate(0 16 16)\"/><ellipse cx=\"16\" cy=\"11\" rx=\"3.1\" ry=\"5.4\" transform=\"rotate(72 16 16)\"/><ellipse cx=\"16\" cy=\"11\" rx=\"3.1\" ry=\"5.4\" transform=\"rotate(144 16 16)\"/><ellipse cx=\"16\" cy=\"11\" rx=\"3.1\" ry=\"5.4\" transform=\"rotate(216 16 16)\"/><ellipse cx=\"16\" cy=\"11\" rx=\"3.1\" ry=\"5.4\" transform=\"rotate(288 16 16)\"/></g><circle cx=\"16\" cy=\"16\" r=\"2\" fill=\"#d4b678\"/></svg>",
      "<svg viewBox=\"0 0 32 32\" focusable=\"false\"><path d=\"M16 2c5 5 4 9 1 12 4-4 9-5 13-2-1 6-5 8-11 7 5 2 8 7 6 12-6 0-9-4-9-10 0 6-3 10-9 11-2-5 1-10 6-13-5 2-10 0-12-5 4-5 9-5 14-1-4-4-5-8 1-11Z\" fill=\"#bba7d8\" fill-opacity=\".82\" stroke=\"#806b9d\" stroke-width=\".8\" stroke-linejoin=\"round\"/><path d=\"M16 12c2 1 3 3 2 5-1 2-4 2-5 0-1-2 1-4 3-5Z\" fill=\"#f6e9ca\" stroke=\"#a18a64\" stroke-width=\".6\"/></svg>",
      "<svg viewBox=\"0 0 36 36\" focusable=\"false\"><g fill=\"#eee7f6\" stroke=\"#9580b2\" stroke-width=\".8\"><path d=\"M9 17C5 10 11 5 16 10c4-6 11-2 8 4 7 1 8 8 1 10 1 7-7 10-10 4-5 5-12 1-9-5-7-2-5-8 3-6Z\"/><path d=\"M23 27c-3-5 1-9 5-6 3-4 7-1 5 3 5 1 4 6-1 7 0 5-5 6-7 2-4 3-8 0-5-4-4-1-3-5 3-2Z\" fill=\"#d5c5e9\"/></g><circle cx=\"16\" cy=\"19\" r=\"2.2\" fill=\"#d3b476\"/><circle cx=\"29\" cy=\"30\" r=\"1.5\" fill=\"#f2e2be\"/></svg>",
      "<svg viewBox=\"0 0 32 32\" focusable=\"false\"><g fill=\"#cbb8e2\" fill-opacity=\".82\" stroke=\"#8d77a8\" stroke-width=\".6\"><path d=\"M16 16C9 13 7 5 11 3c5-2 7 5 6 11Z\"/><path d=\"M16 16c3-7 11-9 13-5 2 5-5 7-11 6Z\"/><path d=\"M16 16c7 3 9 11 5 13-5 2-7-5-6-11Z\"/><path d=\"M16 16c-3 7-11 9-13 5-2-5 5-7 11-6Z\"/><path d=\"M16 16C13 9 17 4 21 6c4 2 1 8-4 10Z\"/></g><circle cx=\"16\" cy=\"16\" r=\"2.4\" fill=\"#f2dfb7\"/></svg>"
    ];
    const mariposa = '<svg viewBox="0 0 64 48" focusable="false"><g class="ala ala-izq"><path d="M30 22C24 8 11 3 7 8 1 16 11 22 24 24 14 24 9 29 13 35c5 6 14-1 18-11Z" fill="#c8b8dd" fill-opacity=".58" stroke="#856c9f" stroke-opacity=".78" stroke-width="1"/><path d="M28 21C23 14 16 10 9 10M26 23 13 18M26 25 14 28M27 27 18 34" fill="none" stroke="#fdfbff" stroke-opacity=".8" stroke-width=".7"/></g><g class="ala ala-der"><path d="M34 22C40 8 53 3 57 8c6 8-4 14-17 16 10 0 15 5 11 11-5 6-14-1-18-11Z" fill="#c8b8dd" fill-opacity=".58" stroke="#856c9f" stroke-opacity=".78" stroke-width="1"/><path d="M36 21c5-7 12-11 19-11M38 23l13-5M38 25l12 3M37 27l9 7" fill="none" stroke="#fdfbff" stroke-opacity=".8" stroke-width=".7"/></g><ellipse cx="32" cy="25" rx="1.45" ry="7.5" fill="#765e90"/><path d="M31 18c-1-3-3-5-5-5M33 18c1-3 3-5 5-5" fill="none" stroke="#765e90" stroke-width=".8" stroke-linecap="round"/></svg>';

    const mobile = window.matchMedia('(max-width: 640px)').matches;
    const particleCount = mobile ? 22 : 36;
    for (let i = 0; i < particleCount; i += 1) {
      const particle = document.createElement('span');
      particle.className = 'flor-particula';
      particle.style.setProperty('--x', (Math.random() * 100) + 'vw');
      particle.style.setProperty('--size', (15 + Math.random() * 10) + 'px');
      particle.style.setProperty('--deriva-a', (Math.random() * 110 - 55) + 'px');
      particle.style.setProperty('--deriva-b', (Math.random() * 150 - 75) + 'px');
      particle.style.setProperty('--duracion', ((mobile ? 12 : 14) + Math.random() * 10) + 's');
      particle.style.setProperty('--demora', (-Math.random() * 24) + 's');
      particle.innerHTML = flores[Math.floor(Math.random() * flores.length)];
      layer.appendChild(particle);
    }

    const butterflyCount = mobile ? 2 : 3;
    function prepararTrayectoria(butterfly) {
      const entre = (min, max) => min + Math.random() * (max - min);
      butterfly.style.setProperty('--altura', entre(8, 86) + 'vh');
      butterfly.style.setProperty('--entrada-x', entre(28, 84) + 'px');
      butterfly.style.setProperty('--margen-salida', entre(24, 52) + 'px');
      butterfly.style.setProperty('--deriva-1', entre(-38, 38) + 'px');
      butterfly.style.setProperty('--deriva-2', entre(-54, 54) + 'px');
      butterfly.style.setProperty('--deriva-3', entre(-44, 44) + 'px');
      butterfly.style.setProperty('--deriva-final', entre(-26, 26) + 'px');
      butterfly.style.setProperty('--giro-1', entre(-8, 8) + 'deg');
      butterfly.style.setProperty('--giro-2', entre(-6, 6) + 'deg');
      butterfly.style.setProperty('--giro-3', entre(-7, 7) + 'deg');
      butterfly.style.setProperty('--giro-final', entre(-4, 4) + 'deg');
    }

    for (let i = 0; i < butterflyCount; i += 1) {
      const butterfly = document.createElement('span');
      const flightDuration = mobile ? 1.15 + Math.random() * 0.45 : 1.85 + Math.random() * 0.45;
      butterfly.className = 'mariposa-voladora';
      butterfly.style.setProperty('--tamano', (mobile ? 34 + Math.random() * 14 : 48 + Math.random() * 22) + 'px');
      butterfly.style.setProperty('--duracion-vuelo', flightDuration.toFixed(2) + 's');
      butterfly.style.setProperty('--fase-vuelo', (-Math.random() * flightDuration).toFixed(2) + 's');
      butterfly.style.setProperty('--fase-aleteo', (-Math.random() * 0.14).toFixed(2) + 's');
      prepararTrayectoria(butterfly);
      butterfly.addEventListener('animationiteration', (event) => {
        if (event.target === butterfly && event.animationName === 'vuelo-izquierda') prepararTrayectoria(butterfly);
      });
      butterfly.innerHTML = mariposa;
      layer.appendChild(butterfly);
    }

    document.body.appendChild(layer);
    window.requestAnimationFrame(() => layer.classList.add('activo'));
  }

})();
