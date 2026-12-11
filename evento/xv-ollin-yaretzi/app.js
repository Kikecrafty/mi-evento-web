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
  const abrir = $('#abrir');
  const sobre = $('#sobre');
  if (gate && abrir) {
    main.inert = true;
    document.body.classList.add('bloqueado');
    abrir.addEventListener('click', () => {
      if (abrir.disabled) return;
      abrir.disabled = true;
      sobre.classList.add('abierto');
      gate.classList.add('saliendo');
      const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 1450;
      window.setTimeout(() => {
        gate.hidden = true;
        main.inert = false;
        document.body.classList.remove('bloqueado');
        document.body.classList.add('invitacion-abierta');
        window.scrollTo(0, 0);
        main.focus({ preventScroll: true });
      }, delay);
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

  const musicButton = $('#musica-control');
  const audio = $('#musica-audio');
  if (d.musica) {
    audio.src = d.musica;
    musicButton.hidden = false;
    musicButton.addEventListener('click', async () => {
      if (audio.paused) {
        try { await audio.play(); musicButton.innerHTML = '<span aria-hidden="true">♫</span> Pausar música'; musicButton.setAttribute('aria-pressed', 'true'); }
        catch (_) { musicButton.innerHTML = '<span aria-hidden="true">♫</span> No se pudo reproducir'; }
      } else {
        audio.pause(); musicButton.innerHTML = '<span aria-hidden="true">♫</span> Activar música'; musicButton.setAttribute('aria-pressed', 'false');
      }
    });
    audio.addEventListener('ended', () => { musicButton.innerHTML = '<span aria-hidden="true">♫</span> Activar música'; musicButton.setAttribute('aria-pressed', 'false'); });
  }

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('movimiento-listo');
    const observer = new IntersectionObserver((entries, self) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); self.unobserve(entry.target); }
    }), { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
    document.querySelectorAll('.revelar').forEach((node) => observer.observe(node));
  }
})();
