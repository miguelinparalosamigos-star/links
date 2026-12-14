/* Enviar un registro al psicólogo ------------------------------------------
   Dos botones y nada más: «Enviar a mi psicólog@» y «Descargar en PDF».
   Al pulsar el primero se pide el correo, se guarda en este dispositivo para
   la próxima vez y se abre el programa de correo con el registro dentro.

   El correo se guarda una sola vez y vale para todas las hojas de la web:
   quien lo escriba en el registro de dolor ya lo tiene puesto en el de sueño.

   No manda nada a ningún servidor: el que envía el correo es el programa de
   correo del propio usuario. Aquí no pasa nada por Psicolinks.              */
(function (raiz) {
  'use strict';

  var CLAVE = 'pl_email_psicologo';
  /* mailto mete el texto entero en la dirección. Los programas de correo
     aguantan bastante, pero no infinito: por encima de esto se corta y se
     avisa de que lo largo va en el PDF. */
  var TOPE = 5000;

  function guardado() {
    try { return localStorage.getItem(CLAVE) || ''; } catch (e) { return ''; }
  }
  function guardar(v) {
    try { localStorage.setItem(CLAVE, v); } catch (e) {}
  }
  function vale(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  }

  function recortar(t) {
    if (encodeURIComponent(t).length <= TOPE) return t;
    var corte = t.length;
    while (corte > 400 && encodeURIComponent(t.slice(0, corte)).length > TOPE - 220) {
      corte = Math.floor(corte * 0.9);
    }
    var salto = t.lastIndexOf('\n', corte);
    return t.slice(0, salto > 400 ? salto : corte) +
      '\n\n[…] El registro es largo y no cabe entero en un correo. ' +
      'Lo que falta está en el PDF: en la página, el botón «Descargar en PDF».';
  }

  /* cfg: { boton, caja, campo, ir, error, asunto, texto }
     - boton: el de «Enviar a mi psicólog@»; abre la cajita del correo
     - ir:    el de «Enviar →» de dentro de la cajita
     - texto: función que devuelve lo que va en el cuerpo del correo         */
  function montar(cfg) {
    var boton = document.getElementById(cfg.boton),
        caja = document.getElementById(cfg.caja),
        campo = document.getElementById(cfg.campo),
        ir = document.getElementById(cfg.ir),
        error = cfg.error ? document.getElementById(cfg.error) : null;
    if (!boton || !caja || !campo || !ir) return;

    function abrir() {
      caja.hidden = false;
      boton.setAttribute('aria-expanded', 'true');
      if (!campo.value) campo.value = guardado();
      campo.focus();
      if (campo.value) campo.select();
    }

    function enviar() {
      var v = campo.value.trim();
      if (!vale(v)) {
        if (error) { error.hidden = false; }
        campo.setAttribute('aria-invalid', 'true');
        campo.focus();
        return;
      }
      if (error) error.hidden = true;
      campo.removeAttribute('aria-invalid');
      guardar(v);
      var cuerpo = recortar(String(cfg.texto() || ''));
      var antes = ir.textContent;
      ir.textContent = 'Abriendo tu correo…';
      setTimeout(function () { ir.textContent = antes; }, 2600);
      window.location.href = 'mailto:' + encodeURIComponent(v) +
        '?subject=' + encodeURIComponent(cfg.asunto || 'Mi registro · Psicolinks') +
        '&body=' + encodeURIComponent(cuerpo);
    }

    boton.addEventListener('click', function () {
      if (caja.hidden) abrir(); else enviar();
    });
    ir.addEventListener('click', enviar);
    campo.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); enviar(); }
    });
    campo.addEventListener('input', function () {
      if (error) error.hidden = true;
      campo.removeAttribute('aria-invalid');
    });
  }

  raiz.PL_correo = { montar: montar, guardado: guardado };
})(window);
