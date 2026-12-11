/**
 * Interactive WebGL Gradient Waves Shader Background
 * Custom WebGL2 Raymarching Plasma Wave Engine
 * Configured for Sohanur Rahman Sohan's Portfolio
 */

(function () {
  const vertexShaderSource = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

  const fragmentShaderSource = `#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform float uSpeed;
uniform float uAmplitude;
uniform float uWaveScale;
uniform float uWaveRatio;
uniform float uSwell;
uniform float uTurbulence;
uniform float uTilt;
uniform float uZoom;
uniform float uHeight;
uniform float uFogDepth;
uniform float uSteps;
uniform float uBrightness;
uniform float uOpacity;
uniform float uGrain;
uniform float uGrainIntensity;
uniform vec2 uMouse;
uniform float uParallax;
uniform bool uEnableMouse;
uniform vec3 uHorizonColor;
uniform vec3 uWaveColor;
uniform vec3 uCrestColor;
uniform float uIsLight;
out vec4 fragColor;

const float MAX_DIST = 20000.0;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float plasma(vec3 r, vec2 freq, vec4 tc) {
  float mx = r.x + tc.x;
  mx += uSwell * sin((r.y + mx) / 20.0 + tc.y);
  float my = r.y - tc.z;
  my += uTurbulence * cos(r.x / 23.0 + tc.w);
  return r.z - (sin(mx * freq.x) * uAmplitude + sin(my * freq.y) * uAmplitude + uHeight);
}

float raymarch(vec3 pos, vec3 dir, vec2 freq, vec4 tc) {
  float dist = 0.0;
  for (int i = 0; i < 128; i++) {
    if (float(i) >= uSteps) break;
    float dscene = plasma(pos + dist * dir, freq, tc);
    if (abs(dscene) < 0.1) break;
    dist += 0.9 * dscene;
    if (!(abs(dist) < MAX_DIST)) return MAX_DIST;
  }
  return dist;
}

void main() {
  float T = iTime * uSpeed;
  vec2 freq = vec2(uWaveScale / 7.0, (uWaveScale * uWaveRatio) / 3.0);
  vec4 tc = vec4(T / 0.130, T / 0.810, T / 0.200, T / 0.710);
  float c, s;
  float vfov = (3.14159 / 2.3) / max(uZoom, 0.05);
  vec3 cam = vec3(0.0, 0.0, 30.0);
  vec2 uv = (gl_FragCoord.xy / iResolution.xy) - 0.5;
  uv.x *= iResolution.x / iResolution.y;
  uv.y *= -1.0;

  vec3 dir = vec3(0.0, 0.0, -1.0);
  float ulen = length(uv);
  float xrot = vfov * ulen;
  c = cos(xrot); s = sin(xrot);
  dir = mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c) * dir;
  vec2 nuv = ulen > 1e-5 ? uv / ulen : vec2(1.0, 0.0);
  c = nuv.x; s = nuv.y;
  dir = mat3(c, -s, 0.0, s, c, 0.0, 0.0, 0.0, 1.0) * dir;
  c = cos(uTilt); s = sin(uTilt);
  dir = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c) * dir;

  if (uEnableMouse) {
    float yaw = (uMouse.x - 0.5) * uParallax * 0.4;
    float pitch = (uMouse.y - 0.5) * uParallax * 0.4;
    c = cos(yaw); s = sin(yaw);
    dir = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c) * dir;
    c = cos(pitch); s = sin(pitch);
    dir = mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c) * dir;
  }

  float dist = raymarch(cam, dir, freq, tc);
  vec3 pos = cam + dist * dir;

  float t = clamp(uFogDepth / max(dist, 0.001), 0.0, 1.0);

  // Dark Palette: Electric indigo/violet into vivid magenta and crisp crest
  vec3 darkHorizon = uHorizonColor;
  vec3 darkWave = uWaveColor;
  vec3 darkCrest = uCrestColor;
  vec3 darkBody = mix(darkWave, darkCrest, clamp(pos.z * 0.08 + 0.5, 0.0, 1.0));
  vec3 darkCol = mix(darkHorizon, darkBody, t) * uBrightness;

  // Light Palette: Rich Luminous Aurora silk waves (vibrant royal indigo, vivid rose-magenta, electric sky cyan)
  vec3 lightHorizon = vec3(0.36, 0.38, 0.96); // Vibrant rich indigo
  vec3 lightWave = vec3(0.96, 0.26, 0.64);    // Saturated rose-magenta
  vec3 lightCrest = vec3(0.00, 0.74, 0.94);   // Vivid electric cyan
  vec3 lightBody = mix(lightWave, lightCrest, clamp(pos.z * 0.08 + 0.5, 0.0, 1.0));
  vec3 lightCol = mix(lightHorizon, lightBody, t) * 1.25;

  vec3 col = mix(darkCol, lightCol, uIsLight);
  // light theme saturation boost, done here instead of a CSS filter on the canvas
  col = mix(col, mix(vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), col, 1.15), uIsLight);
  col = clamp(col, 0.0, 1.0);

  float darkAlpha = clamp(t, 0.0, 1.0) * uOpacity;
  if (uGrain > 0.5) {
    float g = hash21(gl_FragCoord.xy + mod(iTime, 64.0) * 11.0);
    darkAlpha += (g - 0.5) * uGrainIntensity;
  }
  darkAlpha = clamp(darkAlpha, 0.0, 1.0);

  // In Light Mode, boost alpha to 0.52 - 0.60 so the waves pop with clear, rich visibility across the bright canvas
  float lightAlpha = clamp(pow(t, 1.05) * 0.54, 0.0, 0.60);

  float finalAlpha = mix(darkAlpha, lightAlpha, uIsLight);
  fragColor = vec4(col * finalAlpha, finalAlpha);
}`;

  // The engine is plain WebGL with no DOM access, so it runs either in a worker on an OffscreenCanvas
  // (context creation, shader setup and the frame loop then never block the page) or, where that is
  // unsupported, on the page itself. It is stringified into the worker: keep it self-contained.
  // onSettled runs once, when GPU setup has finished or failed
  function wavesEngine(canvas, vertexSource, fragmentSource, options, onSettled) {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false
    });

    if (!gl) {
      console.warn('WebGL2 not supported for GradientWaves background');
      onSettled();
      return null;
    }

    function hexToRgb(hex) {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      if (!result) return [1, 1, 1];
      return [parseInt(result[1], 16) / 255, parseInt(result[2], 16) / 255, parseInt(result[3], 16) / 255];
    }

    // no COMPILE_STATUS check here: that query waits for the compile and blocks the thread.
    // Errors are reported in run(), after the parallel link has finished.
    function createShader(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    }

    // enable before compiling: queried afterwards, getExtension waits for the queued compile
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    const vertexShader = createShader(gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = createShader(gl.FRAGMENT_SHADER, fragmentSource);

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    const raf = self.requestAnimationFrame
      ? self.requestAnimationFrame.bind(self)
      : cb => setTimeout(() => cb(performance.now()), 16);
    const state = {
      width: 0,
      height: 0,
      mouse: [0.5, 0.5],
      targetMouse: [0.5, 0.5],
      light: options.light ? 1 : 0,
      targetLight: options.light ? 1 : 0,
      paused: false
    };
    let uLocs = null;
    let rafId = null;
    const startTime = performance.now();
    let lastDraw = 0;

    // asking for the link status blocks the thread, so poll until the compile is done
    const linked = () => !parallel || gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
      ? run()
      : setTimeout(linked, 50);
    linked();

    function run() {
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error('Program link error:', gl.getProgramInfoLog(program),
          gl.getShaderInfoLog(vertexShader), gl.getShaderInfoLog(fragmentShader));
        onSettled();
        return;
      }

      gl.useProgram(program);

      // Fullscreen Triangle
      const positionBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -1, -1,
         3, -1,
        -1,  3
      ]), gl.STATIC_DRAW);

      const posLoc = gl.getAttribLocation(program, 'position');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      // Uniform Locations
      uLocs = {};
      ['iResolution', 'iTime', 'uSpeed', 'uAmplitude', 'uWaveScale', 'uWaveRatio', 'uSwell', 'uTurbulence',
        'uTilt', 'uZoom', 'uHeight', 'uFogDepth', 'uSteps', 'uBrightness', 'uOpacity', 'uGrain',
        'uGrainIntensity', 'uMouse', 'uParallax', 'uEnableMouse', 'uHorizonColor', 'uWaveColor',
        'uCrestColor', 'uIsLight'
      ].forEach(name => { uLocs[name] = gl.getUniformLocation(program, name); });

      // Set Uniform Values (User Parameters)
      gl.uniform1f(uLocs.uSpeed, 0.4);
      gl.uniform1f(uLocs.uAmplitude, 2.5);
      gl.uniform1f(uLocs.uWaveScale, 0.6);
      gl.uniform1f(uLocs.uWaveRatio, 0.9);
      gl.uniform1f(uLocs.uSwell, 35.0);
      gl.uniform1f(uLocs.uTurbulence, 20.0);
      gl.uniform1f(uLocs.uTilt, 1.11);
      gl.uniform1f(uLocs.uZoom, 1.0);
      gl.uniform1f(uLocs.uHeight, 5.5);
      gl.uniform1f(uLocs.uFogDepth, 15.0);
      gl.uniform1f(uLocs.uSteps, 70.0);
      gl.uniform1f(uLocs.uBrightness, 1.25); // Subtle color pop
      gl.uniform1f(uLocs.uOpacity, 0.85); // Richer color vibrance
      gl.uniform1f(uLocs.uGrain, 1.0);
      gl.uniform1f(uLocs.uGrainIntensity, 0.05);
      gl.uniform1f(uLocs.uParallax, 0.5);
      gl.uniform1i(uLocs.uEnableMouse, 1);

      gl.uniform3fv(uLocs.uHorizonColor, new Float32Array(hexToRgb('#5227FF')));
      gl.uniform3fv(uLocs.uWaveColor, new Float32Array(hexToRgb('#FF9FFC')));
      gl.uniform3fv(uLocs.uCrestColor, new Float32Array(hexToRgb('#FFFFFF')));

      applySize();
      schedule();
      onSettled();
    }

    function applySize() {
      if (!uLocs || !state.width) return;
      if (canvas.width !== state.width || canvas.height !== state.height) {
        canvas.width = state.width;
        canvas.height = state.height;
        gl.viewport(0, 0, state.width, state.height);
        gl.uniform2f(uLocs.iResolution, state.width, state.height);
      }
    }

    function render(currentTime) {
      rafId = null;
      if (state.paused) return;
      // 30 fps leaves the other frames free for scrolling
      if (!options.reduceMotion && currentTime - lastDraw < 30) {
        rafId = raf(render);
        return;
      }
      lastDraw = currentTime;
      // reduced motion: always the same still frame
      gl.uniform1f(uLocs.iTime, options.reduceMotion ? 0 : (currentTime - startTime) * 0.001);

      // Smoothly morph between Dark Mode and Light Mode shader colors
      state.light += (options.reduceMotion ? 1 : 0.12) * (state.targetLight - state.light);
      gl.uniform1f(uLocs.uIsLight, state.light);

      // Smooth mouse lerping
      state.mouse[0] += 0.1 * (state.targetMouse[0] - state.mouse[0]);
      state.mouse[1] += 0.1 * (state.targetMouse[1] - state.mouse[1]);
      gl.uniform2f(uLocs.uMouse, state.mouse[0], state.mouse[1]);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!options.reduceMotion) rafId = raf(render);
    }

    // with reduced motion there is no loop: each change draws one frame
    function schedule() {
      if (uLocs && !rafId && !state.paused) rafId = raf(render);
    }

    return {
      setSize(width, height) { state.width = width; state.height = height; applySize(); schedule(); },
      setMouse(x, y) { state.targetMouse[0] = x; state.targetMouse[1] = y; },
      setLight(light) { state.targetLight = light ? 1 : 0; schedule(); },
      setPaused(paused) { state.paused = paused; schedule(); }
    };
  }

  // Runs in the worker: the first message brings the canvas, later ones call engine methods.
  function workerMain(wavesEngine) {
    let engine = null;
    self.onmessage = ({ data }) => {
      if (data.canvas) {
        engine = wavesEngine(data.canvas, data.vertex, data.fragment, data.options, () => self.postMessage('settled'));
      }
      else if (engine) engine[data.call](...data.args);
    };
  }

  // On the worker path, `call` posts to the worker; otherwise it calls the engine directly.
  function startEngine(canvas, options, onSettled) {
    if (canvas.transferControlToOffscreen && typeof Worker !== 'undefined') {
      try {
        const code = `(${workerMain})(${wavesEngine});`;
        const worker = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
        worker.onmessage = onSettled; // the worker only ever sends 'settled'
        worker.onerror = onSettled;
        const offscreen = canvas.transferControlToOffscreen();
        worker.postMessage({ canvas: offscreen, vertex: vertexShaderSource, fragment: fragmentShaderSource, options }, [offscreen]);
        return (name, ...args) => worker.postMessage({ call: name, args });
      } catch (err) {
        // e.g. a CSP that blocks blob: workers: fall through to the page
      }
    }
    const engine = wavesEngine(canvas, vertexShaderSource, fragmentShaderSource, options, onSettled);
    return engine && ((name, ...args) => engine[name](...args));
  }

  function initGradientWaves() {
    let canvas = document.getElementById('gradient-waves-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'gradient-waves-canvas';
      canvas.className = 'gradient-waves-background';
      document.body.prepend(canvas);
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isLight = () => document.documentElement.getAttribute('data-theme') === 'light';
    // lanyard.js waits for this, so the two WebGL setups do not compete for a cold GPU
    const settled = () => {
      window.gradientWavesSettled = true;
      window.dispatchEvent(new Event('gradientwaves:settled'));
    };
    const call = startEngine(canvas, { reduceMotion, light: isLight() }, settled);
    if (!call) return;

    // the waves are soft, so half resolution looks the same and costs a fraction
    const resize = () => call('setSize', Math.round(window.innerWidth * 0.5), Math.round(window.innerHeight * 0.5));
    window.addEventListener('resize', resize);
    resize();

    if (!reduceMotion) {
      window.addEventListener('mousemove', e => {
        call('setMouse', e.clientX / window.innerWidth, 1.0 - (e.clientY / window.innerHeight));
      });
    }
    // the theme toggle sets data-theme on <html> and <body> together
    new MutationObserver(() => call('setLight', isLight()))
      .observe(document.documentElement, { attributeFilter: ['data-theme'] });
    document.addEventListener('visibilitychange', () => call('setPaused', document.hidden));
  }

  // WebGL setup is heavy: wait until the page has loaded and the browser is idle
  const start = () => (window.requestIdleCallback || setTimeout)(initGradientWaves, { timeout: 800 });
  if (document.readyState === 'complete') {
    start();
  } else {
    window.addEventListener('load', start);
  }
})();
