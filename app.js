/**
 * Ultimate Zinger Burger Website
 * Core Animation Engine, Interactive Canvas, & Audio Synthesis
 */

document.addEventListener("DOMContentLoaded", () => {
  // Config & Constants
  const TOTAL_FRAMES = 210;
  const IMAGE_DIR = "./New folder";
  const FRAME_PREFIX = "ezgif-frame-";
  const FRAME_EXT = ".jpg";

  // Elements
  const canvas = document.getElementById("burger-canvas");
  const ctx = canvas.getContext("2d");
  const loaderOverlay = document.getElementById("loader-overlay");
  const loaderBarFill = document.getElementById("loader-bar-fill");
  const loaderStatus = document.getElementById("loader-status");
  const header = document.getElementById("main-header");
  
  // UI Cards
  const cards = {
    topBun: document.getElementById("card-top-bun"),
    sauceVeggies: document.getElementById("card-sauce-veggies"),
    zingerFillet: document.getElementById("card-zinger-fillet")
  };

  // Audio State & Toggle Elements
  const audioToggle = document.getElementById("audio-toggle");
  const audioPrompt = document.getElementById("audio-prompt");
  const audioAllowBtn = document.getElementById("audio-allow-btn");

  let images = [];
  let isLoaded = false;
  let currentFrameIndex = 1;
  let hasCrunched = false;
  let audioContextInitialized = false;

  // Sound Engine
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.rumbleNode = null;
      this.rumbleGain = null;
      this.isMuted = true;
    }

    init() {
      if (this.ctx) return;
      
      // Create audio context
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.audioContextInitialized = true;
      
      // Setup cosmic rumble
      this.setupCosmicRumble();
      
      // If we are not muted, start playing
      if (!this.isMuted) {
        this.unmute();
      }
    }

    setupCosmicRumble() {
      if (!this.ctx) return;

      // Create nodes
      this.rumbleGain = this.ctx.createGain();
      this.rumbleGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.rumbleGain.connect(this.ctx.destination);

      // Low rumble oscillator (35Hz)
      const osc1 = this.ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(35, this.ctx.currentTime);

      // Sub harmonic oscillator (55Hz)
      const osc2 = this.ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(55, this.ctx.currentTime);

      // Deep harmonic oscillator (80Hz)
      const osc3 = this.ctx.createOscillator();
      osc3.type = "sine";
      osc3.frequency.setValueAtTime(80, this.ctx.currentTime);

      // Modulator LFO for spaceship "pulsing" feel
      const lfo = this.ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(0.2, this.ctx.currentTime); // 0.2Hz, very slow pulse

      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(15, this.ctx.currentTime); // modulate volume

      // Filter to smooth out high frequencies
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(90, this.ctx.currentTime); // lowpass at 90Hz
      filter.Q.setValueAtTime(1.5, this.ctx.currentTime);

      // Connect LFO modulation to filters
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      // Connect oscillators to filter
      osc1.connect(filter);
      osc2.connect(filter);
      osc3.connect(filter);

      // Filter connects to gain node
      filter.connect(this.rumbleGain);

      // Start oscillators
      osc1.start(0);
      osc2.start(0);
      osc3.start(0);
      lfo.start(0);
    }

    playCrunch() {
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;
      
      // --- CRUNCH COMPONENT 1: LOW FREQUENCY IMPACT ---
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      
      bassOsc.type = "triangle";
      bassOsc.frequency.setValueAtTime(160, now);
      bassOsc.frequency.exponentialRampToValueAtTime(30, now + 0.15);
      
      bassGain.gain.setValueAtTime(0.8, now);
      bassGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      
      bassOsc.connect(bassGain);
      bassGain.connect(this.ctx.destination);
      
      bassOsc.start(now);
      bassOsc.stop(now + 0.3);

      // --- CRUNCH COMPONENT 2: SHATTERING BREADING (WHITE NOISE) ---
      // Generate noise buffer
      const bufferSize = this.ctx.sampleRate * 0.4; // 0.4 seconds
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;

      // Bandpass filter to make it crisp and crunchy
      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.setValueAtTime(1800, now);
      bandpass.Q.setValueAtTime(1.8, now);

      // Add a highpass filter for extra crispiness
      const highpass = this.ctx.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.setValueAtTime(800, now);

      const noiseGain = this.ctx.createGain();
      
      // Simulate multi-impact crunch teeth crackles
      noiseGain.gain.setValueAtTime(0, now);
      noiseGain.gain.linearRampToValueAtTime(0.6, now + 0.01);
      noiseGain.gain.setValueAtTime(0.1, now + 0.03);
      noiseGain.gain.linearRampToValueAtTime(0.7, now + 0.05);
      noiseGain.gain.setValueAtTime(0.2, now + 0.07);
      noiseGain.gain.linearRampToValueAtTime(0.8, now + 0.09);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

      noiseSource.connect(bandpass);
      bandpass.connect(highpass);
      highpass.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);

      noiseSource.start(now);
      noiseSource.stop(now + 0.4);
    }

    mute() {
      this.isMuted = true;
      if (this.rumbleGain) {
        this.rumbleGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.3);
      }
      audioToggle.classList.remove("active");
    }

    unmute() {
      this.isMuted = false;
      this.init(); // ensure context exists
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      if (this.rumbleGain) {
        this.rumbleGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.rumbleGain.gain.linearRampToValueAtTime(0.25, this.ctx.currentTime + 1.5);
      }
      audioToggle.classList.add("active");
    }

    toggle() {
      if (this.isMuted) {
        this.unmute();
      } else {
        this.mute();
      }
    }
  }

  const audio = new AudioEngine();

  // Setup Image preloading
  function preloadImages() {
    let loadedCount = 0;

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      const frameNum = String(i).padStart(3, "0");
      img.src = `${IMAGE_DIR}/${FRAME_PREFIX}${frameNum}${FRAME_EXT}?v=2`;
      
      img.onload = () => {
        loadedCount++;
        const percent = Math.floor((loadedCount / TOTAL_FRAMES) * 100);
        loaderBarFill.style.width = `${percent}%`;
        loaderStatus.innerText = `Preloading assets (${percent}%)`;

        if (loadedCount === TOTAL_FRAMES) {
          isLoaded = true;
          onPreloadComplete();
        }
      };

      img.onerror = () => {
        console.error(`Failed to load image frame: ${img.src}`);
        // Increment anyway to prevent preloader lockup
        loadedCount++;
      };

      images.push(img);
    }
  }

  function onPreloadComplete() {
    // Hide Loader Overlay
    setTimeout(() => {
      loaderOverlay.style.opacity = 0;
      setTimeout(() => {
        loaderOverlay.style.display = "none";
        
        // Show audio prompt toast
        showAudioPrompt();
      }, 800);
    }, 500);

    // Initial canvas sizing and draw
    resizeCanvas();
    drawFrame(1);

    // Setup interactive animations
    initializeScrollTimeline();
    setupMouseParallax();
  }

  // Canvas Drawing & Aspect Containment
  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);

    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;

    // Redraw current frame
    if (isLoaded) {
      drawFrame(currentFrameIndex);
    }
  }

  function drawFrame(index) {
    if (!images[index - 1]) return;
    
    currentFrameIndex = index;
    const img = images[index - 1];

    // Clear canvas
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // Calculate aspect ratio containment (object-fit: contain equivalent)
    const imgWidth = img.naturalWidth || 1920;
    const imgHeight = img.naturalHeight || 1080;
    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = window.innerWidth / window.innerHeight;

    let drawWidth, drawHeight, x, y;

    if (canvasRatio > imgRatio) {
      // Screen is wider than image
      drawHeight = window.innerHeight;
      drawWidth = drawHeight * imgRatio;
      x = (window.innerWidth - drawWidth) / 2;
      y = 0;
    } else {
      // Screen is taller than image
      drawWidth = window.innerWidth;
      drawHeight = drawWidth / imgRatio;
      x = 0;
      y = (window.innerHeight - drawHeight) / 2;
    }

    ctx.drawImage(img, x, y, drawWidth, drawHeight);
  }

  // GSAP & ScrollTrigger Animations
  function initializeScrollTimeline() {
    gsap.registerPlugin(ScrollTrigger);

    // Timeline configuration object
    const animObj = { frame: 1 };

    // Register primary scroll timeline scrub
    const burgerTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: "#app-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.2,
        onUpdate: (self) => {
          const frame = Math.floor(animObj.frame);
          if (frame !== currentFrameIndex && frame >= 1 && frame <= TOTAL_FRAMES) {
            drawFrame(frame);
            onFrameChange(frame);
          }
          
          // Animate header visibility based on scroll speed / phase
          handleHeaderVisibility(self);
          
          // Decay the low-gravity floating loops as scroll progresses
          decayFloatingEffect(self.progress);
        }
      }
    });

    // Animate the frames parameter linearly
    burgerTimeline.to(animObj, {
      frame: TOTAL_FRAMES,
      ease: "none"
    });

    // Phase 1 Micro-Interaction: Low Gravity sinusoidal floating loop
    setupLowGravityFloating();
  }

  // Sinusoidal floating animation state
  let floatTween = null;
  
  function setupLowGravityFloating() {
    floatTween = gsap.to(".canvas-wrapper", {
      y: "+=12",
      x: "+=6",
      rotation: 0.8,
      ease: "sine.inOut",
      duration: 3.5,
      yoyo: true,
      repeat: -1,
      transformOrigin: "center center"
    });
  }

  function decayFloatingEffect(progress) {
    if (!floatTween) return;

    // Decay floating motion amplitude to 0 as the user scrolls beyond 8% progress
    if (progress > 0.08) {
      gsap.to(floatTween, { timeScale: 0, duration: 0.5 });
      gsap.to(".canvas-wrapper", { y: 0, x: 0, rotation: 0, duration: 0.5 });
    } else {
      // Restore floating loop speed and position when scrolled back near top
      const factor = (0.08 - progress) / 0.08; // scale between 1 and 0
      gsap.to(floatTween, { timeScale: factor, duration: 0.3 });
    }
  }

  // Precise Frame-Bound Callbacks (Text overlays & audio triggers)
  function onFrameChange(frame) {
    // --- COPY CARDS TRIGGERS ---
    // Trigger Card 1: Top Bun (Frame 50)
    toggleCard(cards.topBun, frame >= 42 && frame <= 78);

    // Trigger Card 2: Sauce & Veggies (Frame 90)
    toggleCard(cards.sauceVeggies, frame >= 84 && frame <= 122);

    // Trigger Card 3: Zinger Fillet (Frame 140)
    toggleCard(cards.zingerFillet, frame >= 128 && frame <= 175);

    // --- HERO CONTENT FADE OUT ---
    // Fade out landing text during explosion transition (Phase 2)
    const heroContent = document.getElementById("hero-content");
    if (frame > 25) {
      const opacity = Math.max(0, 1 - (frame - 25) / 20);
      heroContent.style.opacity = opacity;
      heroContent.style.pointerEvents = opacity > 0.1 ? "auto" : "none";
    } else {
      heroContent.style.opacity = 1;
      heroContent.style.pointerEvents = "auto";
    }

    // --- AUDIO CLAP/CRUNCH ON SHUT ---
    // Exactly at frame 210, play crunch sound once. Reset when user scrolls back.
    if (frame >= 208) {
      if (!hasCrunched) {
        audio.playCrunch();
        hasCrunched = true;
        // Trigger a subtle tactile vibration if supported on mobile devices
        if (navigator.vibrate) {
          navigator.vibrate([40, 20, 60]);
        }
      }
    } else if (frame < 198) {
      // Reset trigger only when scrolled back up significantly to prevent spam
      hasCrunched = false;
    }
  }

  function toggleCard(card, show) {
    if (show) {
      card.classList.add("active");
    } else {
      card.classList.remove("active");
    }
  }

  // Header auto-hider during intensive scroll phases
  let lastScrollY = window.scrollY;
  function handleHeaderVisibility(scrollTriggerInstance) {
    const frame = currentFrameIndex;
    
    // Hide header during intense deconstruction scroll phases
    // (Frame 41 to 180 is the explosion + macro view)
    const isInIntensePhase = frame >= 41 && frame <= 180;
    
    if (isInIntensePhase) {
      header.classList.add("hidden");
    } else {
      // Standard show/hide based on scroll direction near header boundaries
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        header.classList.add("hidden");
      } else {
        header.classList.remove("hidden");
      }
      lastScrollY = currentScrollY;
    }
  }

  // Interactive 3D Parallax Tilt Effect
  function setupMouseParallax() {
    window.addEventListener("mousemove", (e) => {
      // Only apply tilt when burger is in exploded phase (Frame 45 to 180)
      if (currentFrameIndex < 45 || currentFrameIndex > 180) {
        gsap.to(canvas, { rotateX: 0, rotateY: 0, scale: 1, duration: 0.6, ease: "power2.out" });
        return;
      }

      // Calculate normalized mouse positions (-0.5 to 0.5)
      const nx = (e.clientX / window.innerWidth) - 0.5;
      const ny = (e.clientY / window.innerHeight) - 0.5;

      // Apply subtle rotations
      const maxRotX = 8; // degrees
      const maxRotY = 8; // degrees
      
      gsap.to(canvas, {
        rotateY: nx * maxRotY,
        rotateX: -ny * maxRotX,
        scale: 1.02, // subtle zoom on interaction
        duration: 0.8,
        ease: "power1.out"
      });
    });
  }

  // Audio Prompt and UI Setup
  function showAudioPrompt() {
    // Show prompt after a short delay
    setTimeout(() => {
      audioPrompt.classList.add("show");
    }, 1000);
  }

  function dismissAudioPrompt() {
    audioPrompt.classList.remove("show");
  }

  // Event Listeners
  audioAllowBtn.addEventListener("click", () => {
    audio.unmute();
    dismissAudioPrompt();
  });

  audioToggle.addEventListener("click", (e) => {
    e.preventDefault();
    dismissAudioPrompt();
    audio.toggle();
  });

  // User interactions anywhere on page initializes/resumes Web Audio Context
  const initAudioOnInteraction = () => {
    audio.init();
    // Remove listeners once context is set
    window.removeEventListener("click", initAudioOnInteraction);
    window.removeEventListener("touchstart", initAudioOnInteraction);
    window.removeEventListener("scroll", initAudioOnInteraction);
  };

  window.addEventListener("click", initAudioOnInteraction);
  window.addEventListener("touchstart", initAudioOnInteraction);
  window.addEventListener("scroll", initAudioOnInteraction);

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth'
        });
      }
    });
  });

  // Menu selection card buttons
  document.querySelectorAll(".btn-select-burger").forEach(button => {
    button.addEventListener("click", (e) => {
      const burgerValue = e.target.getAttribute("data-burger");
      const itemSelect = document.getElementById("order-item");
      if (itemSelect) {
        itemSelect.value = burgerValue;
      }
      
      // Scroll smoothly to order form
      const orderSection = document.getElementById("sec-order");
      if (orderSection) {
        orderSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // Order Form Submission & Success Modal
  const orderForm = document.getElementById("order-form");
  const successModal = document.getElementById("order-success-modal");
  const closeSuccessBtn = document.getElementById("close-success-btn");

  if (orderForm) {
    orderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      // Play the crunch sound on successful submit!
      audio.playCrunch();
      
      // Show the success modal
      if (successModal) {
        successModal.classList.add("show");
      }
      
      // Trigger mobile vibration
      if (navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
      }
    });
  }

  if (closeSuccessBtn && successModal && orderForm) {
    closeSuccessBtn.addEventListener("click", () => {
      successModal.classList.remove("show");
      orderForm.reset();
    });
  }

  // Resize listener
  window.addEventListener("resize", resizeCanvas);

  // Initialize preload sequence
  preloadImages();
});
