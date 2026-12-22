/* Fondo fluido de la portada (#hero) y de Turnos ([data-fluido="dia"|"noche"]).
   Se abre con el mouse o el dedo. Si no hay WebGL o se pidió reducir movimiento, queda el fondo de CSS. */
(function () {
  var hero = document.querySelector('#hero, [data-fluido]');
  // fondo claro, fondo oscuro, tres colores que fluyen y el del toque
  var PALETAS = {
    portada: ['#fffaf3', '#ffecd6', '#ffab70', '#ffd17a', '#80dec7', '#fffbf5'],
    dia:     ['#dcfce7', '#a7f3c4', '#4ade80', '#fde68a', '#7dd8cc', '#f7fff9'],
    noche:   ['#052e16', '#04211a', '#0f5c33', '#0a4550', '#14532d', '#2f9e63']
  };
  if (!hero || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var c = document.createElement('canvas'); c.className = 'fluido'; c.setAttribute('aria-hidden', 'true');
  var gl = c.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return;

  var N = 8, VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision highp float;uniform vec2 r;uniform float t,celu,todo;uniform vec3 k[6];uniform vec4 g[' + N + '];',
    'float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);',
    ' return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float m(float a){return smoothstep(.42,.78,a);}',
    'void main(){vec2 uv=gl_FragCoord.xy/r;uv.y=1.-uv.y;float asp=r.x/r.y;vec2 p=vec2(uv.x*asp,uv.y);float abre=0.;',
    // cada punto del recorrido del dedo empuja el líquido hacia afuera
    ' for(int i=0;i<' + N + ';i++){vec2 d=p-vec2(g[i].x*asp,g[i].y);float f=g[i].z*exp(-dot(d,d)*26.);p+=d*f*.9;abre+=f;}',
    ' vec2 q=p*mix(1.25,2.1,celu);float s=t*.075;',
    ' vec2 w=vec2(n(q+vec2(s,-s*.7)),n(q+vec2(5.2-s*.8,1.3+s)));',
    ' vec2 v=vec2(n(q+2.4*w+vec2(1.7,9.2)+s*.9),n(q+2.4*w+vec2(8.3,2.8)-s*.7));',
    ' float a=n(q+2.6*v+s*.4),b=n(q*1.1+2.4*v.yx+vec2(3.1,7.7)),e=n(q*.95+2.5*w+vec2(6.4,1.9)-s*.3);',
    ' vec3 col=mix(k[0],k[1],smoothstep(0.,1.,uv.y*.75+uv.x*.25));',
    // más color del lado de la foto, casi nada debajo del texto
    ' float zona=mix(smoothstep(.3,.62,uv.x),smoothstep(.5,.8,uv.y),celu);zona=max(mix(.05,1.,zona),todo);',
    ' float na=m(a),am=m(b)*(1.-na*.6),ve=smoothstep(.56,.84,e)*(1.-na)*(1.-am*.8);col=mix(col,k[3],am*.75*zona);col=mix(col,k[2],na*.72*zona);col=mix(col,k[4],ve*.8*zona);',
    ' col=mix(col,k[5],clamp(abre*.42,0.,.6));',
    ' col+=(h(gl_FragCoord.xy+fract(t))-.5)/170.;gl_FragColor=vec4(col,1.);}'
  ].join('\n');
  function sh(tipo, src) { var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['r', 't', 'celu', 'g', 'todo', 'k'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });

  var puesta = '';
  function pinta() { // cambia sola si la página pasa de día a noche
    var n = hero.dataset.fluido || 'portada'; if (n === puesta) return; puesta = n;
    var v = []; (PALETAS[n] || PALETAS.portada).forEach(function (h) { for (var i = 1; i < 7; i += 2) v.push(parseInt(h.substr(i, 2), 16) / 255); });
    gl.uniform3fv(U.k, new Float32Array(v)); gl.uniform1f(U.todo, n === 'portada' ? 0 : 1);
  }
  function mide() { // un tercio del tamaño: el dibujo es difuso y así no exige al celular
    c.width = Math.max(2, Math.round(hero.clientWidth / 3)); c.height = Math.max(2, Math.round(hero.clientHeight / 3));
    gl.viewport(0, 0, c.width, c.height);
  }
  var gotas = new Float32Array(N * 4), sig = 0, ux = -1, uy = -1;
  function toca(ev) {
    var b = hero.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width, y = (ev.clientY - b.top) / b.height;
    var dx = (x - ux) * b.width, dy = (y - uy) * b.height;
    if (ev.type === 'pointermove' && dx * dx + dy * dy < 900) return;
    ux = x; uy = y; gotas.set([x, y, 0, 1], sig * 4); sig = (sig + 1) % N;
  }
  hero.addEventListener('pointermove', toca, { passive: true });
  hero.addEventListener('pointerdown', toca, { passive: true });

  var id = 0, antes = 0, t = 20, seVe = true, viva = true;
  function dibuja(ms) {
    id = requestAnimationFrame(dibuja);
    if (ms - antes < 31) return;                       // 30 cuadros por segundo alcanzan
    var dt = Math.min(.1, (ms - antes) / 1000); antes = ms; t += dt;
    for (var i = 0; i < N; i++) { var k = i * 4; gotas[k + 3] *= Math.exp(-dt * 1.5); gotas[k + 2] += (gotas[k + 3] - gotas[k + 2]) * Math.min(1, dt * 7); }
    pinta(); gl.uniform2f(U.r, c.width, c.height); gl.uniform1f(U.t, t); gl.uniform1f(U.celu, hero.clientWidth <= 960 ? 1 : 0); gl.uniform4fv(U.g, gotas);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function sigue() { cancelAnimationFrame(id); if (seVe && viva && !document.hidden) id = requestAnimationFrame(dibuja); }
  c.addEventListener('webglcontextlost', function () { viva = false; sigue(); hero.classList.remove('con-fluido'); c.remove(); });
  document.addEventListener('visibilitychange', sigue);
  hero.insertBefore(c, hero.firstChild); mide(); hero.classList.add('con-fluido');
  if ('ResizeObserver' in window) new ResizeObserver(mide).observe(hero); else addEventListener('resize', mide);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seVe = es[0].isIntersecting; sigue(); }).observe(hero);
  sigue();
})();
