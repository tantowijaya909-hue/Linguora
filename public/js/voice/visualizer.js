export function createVisualizer(canvas) {
  let ctx, audio, frame, state = 'idle';
  const analysers = {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function draw(t = 0) {
    ctx ??= canvas.getContext('2d');
    const w = (canvas.width = canvas.clientWidth * devicePixelRatio);
    const h = (canvas.height = canvas.clientHeight * devicePixelRatio);
    const analyser = state === 'speaking' ? analysers.remote : analysers.mic;
    let data;
    if (analyser) { data = new Uint8Array(analyser.frequencyBinCount); analyser.getByteFrequencyData(data); }
    ctx.fillStyle = getComputedStyle(canvas).getPropertyValue(state === 'speaking' ? '--coral' : '--teal');
    const bars = 32, gap = w / bars;
    for (let i = 0; i < bars; i += 1) {
      let v = 0.04;
      if (data) v = Math.max(v, data[i] / 255);
      else if (state === 'speaking' && !reduce) v = 0.25 + 0.3 * Math.abs(Math.sin(t / 160 + i * 0.7));
      const bh = v * h;
      ctx.fillRect(i * gap + gap * 0.2, (h - bh) / 2, gap * 0.6, bh);
    }
    if (canvas.isConnected) frame = requestAnimationFrame(draw);
  }

  return {
    attach(name, stream) {
      audio ??= new AudioContext();
      audio.resume();
      const analyser = audio.createAnalyser();
      analyser.fftSize = 128;
      audio.createMediaStreamSource(stream).connect(analyser);
      analysers[name] = analyser;
    },
    setState(s) { state = s; },
    start() { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); },
    release() {
      for (const k of Object.keys(analysers)) delete analysers[k];
      audio?.close();
      audio = undefined;
    },
  };
}
