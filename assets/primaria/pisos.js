(() => {
  const speech = document.querySelector(".speech");
  const toggle = document.querySelector(".sound-switch");
  const characters = document.querySelectorAll("[data-voice]");
  const voices = {
    chispa: { notes: [392, 494, 587, 784], wave: "triangle", line: "¡Que empiece la función! ¿Subimos al teatrito?" },
    flor: { notes: [523, 698, 659], wave: "sine", line: "¡Flor te saluda desde el primer piso!" },
    gota: { notes: [349, 523, 698], wave: "triangle", line: "¡Gota ya está lista para saltar!" },
    titere: { notes: [659, 523, 784], wave: "sine", line: "¡Arriba el telón del segundo piso!" },
    monstruo: { notes: [220, 165, 110], wave: "triangle", line: "¡Todos al tobogán!" }
  };
  let context;
  let melody;
  let soundOn = true;
  const stop = () => {
    if (!melody) return;
    melody.disconnect();
    melody = null;
  };
  toggle.onclick = () => {
    soundOn = !soundOn;
    if (!soundOn) stop();
    toggle.setAttribute("aria-pressed", String(soundOn));
    toggle.textContent = soundOn ? "Sonido activado" : "Sonido apagado";
  };
  async function play(voice) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!soundOn || !Audio) return;
    context ??= new Audio();
    if (context.state !== "running") await context.resume();
    if (!soundOn || context.state !== "running") return;
    stop();
    const output = context.createGain();
    melody = output;
    output.connect(context.destination);
    voice.notes.forEach((pitch,i) => {
      const start = context.currentTime + .015 + i * .11;
      const osc = context.createOscillator();
      const volume = context.createGain();
      osc.type = voice.wave;
      osc.frequency.setValueAtTime(pitch * .91, start);
      osc.frequency.exponentialRampToValueAtTime(pitch,start + .035);
      volume.gain.setValueAtTime(.0001,start);
      volume.gain.exponentialRampToValueAtTime(.085,start + .012);
      volume.gain.exponentialRampToValueAtTime(.0001,start + .24);
      osc.connect(volume).connect(output);
      osc.onended = () => {
        osc.disconnect(); volume.disconnect();
        if (i === voice.notes.length - 1 && melody === output) stop();
      };
      osc.start(start); osc.stop(start + .25);
    });
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  characters.forEach(button => button.addEventListener("click", () => {
    const voice = voices[button.dataset.voice];
    play(voice).catch(() => {});
    if (button.closest(".playhouse")) speech.textContent = voice.line;
    if (window.gsap && !reduced.matches) {
      const target = button.querySelector("img") || button.querySelector(".forehead");
      gsap.fromTo(target,{scaleX:1.1,scaleY:.87},{scaleX:1,scaleY:1,transformOrigin:"50% 95%",duration:.62,ease:"elastic.out(1,.35)",overwrite:true});
    }
  }));
  if (window.gsap && window.ScrollTrigger) gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    gsap.from(".host", {xPercent:-18, rotation:-9, duration:.85, ease:"back.out(1.4)",scrollTrigger:{trigger:".guide",start:"top 97%",once:true}});
    gsap.to(".resident", {yPercent:-8,rotation:4,duration:1.3,repeat:-1,yoyo:true,stagger:.23,ease:"sine.inOut"});
  });
})();
