/* Kundenstimmen: eine Stimme zur Zeit, Auswahl über Namen, Pfeile, Tastatur oder Wischen.
   Die Texte stehen vollständig im HTML, ohne dieses Skript sind alle untereinander lesbar.
   Nichts läuft von allein weiter. */
(function(){
  var brett = document.getElementById('brett');
  if (!brett) return;
  var stimmen = Array.prototype.slice.call(brett.querySelectorAll('.stimme'));
  var namen = document.getElementById('namen'), zeichen = document.getElementById('abbund');
  var kerbfeld = zeichen.parentNode;
  var zahl = document.getElementById('s-akt'), n = stimmen.length, nr = 0;

  /* Abbundzeichen: so nummeriert der Zimmermann seine Balken, als gestochene römische Ziffern */
  function roemisch(z){
    var s = '';
    while (z >= 10){ s += 'X'; z -= 10; }
    return s + ['','I','II','III','IV','V','VI','VII','VIII','IX'][z];
  }
  function kerben(z){
    var x = 3, teile = [];
    roemisch(z).split('').forEach(function(c){
      if (c === 'I'){ teile.push('M'+x+' 2V38'); x += 13; }
      if (c === 'V'){ teile.push('M'+x+' 2L'+(x+11)+' 38', 'M'+(x+22)+' 2L'+(x+11)+' 38'); x += 33; }
      if (c === 'X'){ teile.push('M'+x+' 2L'+(x+22)+' 38', 'M'+(x+22)+' 2L'+x+' 38'); x += 33; }
    });
    zeichen.setAttribute('viewBox', '0 0 ' + x + ' 40');
    zeichen.setAttribute('width', x);
    zeichen.innerHTML = teile.map(function(d, i){ return '<path d="'+d+'" style="animation-delay:'+(i*0.09).toFixed(2)+'s"/>'; }).join('');
  }

  var knoepfe = stimmen.map(function(s, i){
    var li = document.createElement('li'), b = document.createElement('button'), z = document.createElement('i'), t = document.createElement('span');
    b.type = 'button'; z.textContent = roemisch(i + 1); z.setAttribute('aria-hidden', 'true');
    t.textContent = s.querySelector('figcaption b').textContent;
    b.appendChild(z); b.appendChild(t); li.appendChild(b); namen.appendChild(li);
    b.addEventListener('click', function(){ waehle(i); });
    return b;
  });

  function zeige(i){
    nr = (i + n) % n;
    stimmen.forEach(function(s, k){ s.classList.toggle('an', k === nr); });
    knoepfe.forEach(function(b, k){ if (k === nr) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    zahl.textContent = nr + 1;
    stimmen[nr].insertBefore(kerbfeld, stimmen[nr].firstChild); // das Zeichen wandert mit seiner Stimme
    kerben(nr + 1);
  }

  /* Am Handy ist jede Stimme so hoch wie ihr Text. Ist der Anfang schon aus dem Bild, dorthin zurückspringen. */
  function waehle(i){
    zeige(i);
    if (window.matchMedia('(max-width:960px)').matches && brett.getBoundingClientRect().top < 0)
      brett.scrollIntoView({block:'start'});
  }
  document.getElementById('s-zurueck').addEventListener('click', function(){ waehle(nr - 1); });
  document.getElementById('s-weiter').addEventListener('click', function(){ waehle(nr + 1); });
  brett.addEventListener('keydown', function(e){
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight'){
      e.preventDefault(); waehle(nr + (e.key === 'ArrowRight' ? 1 : -1));
      if (namen.contains(document.activeElement)) knoepfe[nr].focus();
    }
  });
  var x0 = null, y0 = null;
  brett.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive:true});
  brett.addEventListener('touchend', function(e){
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) waehle(nr + (dx < 0 ? 1 : -1));
  }, {passive:true});

  brett.classList.add('an-js');
  zeige(0);

  /* Der erste Auftritt läuft erst, wenn das Brett im Bild ist */
  if ('IntersectionObserver' in window){
    var sicht = new IntersectionObserver(function(e){
      if (e[0].isIntersecting){ brett.classList.add('gesehen'); sicht.disconnect(); }
    }, {rootMargin:'0px 0px -25% 0px'});
    sicht.observe(brett);
  } else brett.classList.add('gesehen');
})();
