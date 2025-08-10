// Main script for GSAP animations + rakhi builder + navigation
// Make sure GSAP is loaded on pages

// ---------- Shared Helpers ----------
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

/* ---------- INDEX PAGE ---------- */
if (document.getElementById('openButton')) {
  (function indexInit(){
    const openBtn = document.getElementById('openButton');
    const flap = document.getElementById('flap');
    const letter = document.getElementById('letter');
    const envelope = document.getElementById('envelope');

    // ripple effect
    openBtn.addEventListener('click', (e)=>{
      const ripple = document.createElement('span');
      ripple.style.position = 'absolute';
      ripple.style.borderRadius = '50%';
      ripple.style.transform = 'scale(0)';
      ripple.style.opacity = '0.6';
      ripple.style.background = 'rgba(255,255,255,0.25)';
      const rect = openBtn.getBoundingClientRect();
      ripple.style.left = (e.clientX - rect.left) + 'px';
      ripple.style.top = (e.clientY - rect.top) + 'px';
      ripple.style.width = ripple.style.height = Math.max(rect.width, rect.height) * 2 + 'px';
      ripple.style.marginLeft = '-' + (parseFloat(ripple.style.width)/2) + 'px';
      ripple.style.marginTop = '-' + (parseFloat(ripple.style.height)/2) + 'px';
      openBtn.appendChild(ripple);
      gsap.to(ripple,{duration:0.7, scale:1.0, opacity:0, ease:"power2.out", onComplete: ()=>ripple.remove()});
    });

    // envelope open animation (GSAP timeline)
    openBtn.addEventListener('click', async ()=>{
      openBtn.disabled = true;
      const tl = gsap.timeline();
      tl.to('#flap',{duration:0.7, rotateX: -180, transformOrigin:'50% 100%', ease:'power3.inOut'});
      tl.to('#letter',{duration:0.6, y: -120, ease:'expo.out'}, '-=0.25');
      tl.to(envelope,{duration:0.5, scale:1.03, y:-6, ease:'power1.out'}, '-=0.45');
      tl.to('.seal',{duration:0.5, scale:0.2, opacity:0, ease:'power1.in'}, '-=0.45');
      await sleep(1100);
      window.location.href = 'letter.html';
    });
  })();
}

/* ---------- LETTER PAGE ---------- */
if (document.getElementById('letterContent')) {
  (function letterInit(){
    const nodes = document.querySelectorAll('.letter-content p');
    gsap.from(nodes, {y:20, opacity:0, duration:0.7, stagger:0.18, ease:'power2.out'});

    const next = document.getElementById('nextButton');
    const back = document.getElementById('backButton');
    if (next) next.addEventListener('click', ()=> {
      gsap.to('.card',{y:-12, opacity:0, duration:0.5, ease:'power1.in', onComplete: ()=> window.location.href = 'rakhi.html' });
    });
    if (back) back.addEventListener('click', ()=> {
      gsap.to('.card',{y:-8, opacity:0, duration:0.45, ease:'power1.in', onComplete: ()=> window.location.href = 'index.html' });
    });
  })();
}

/* ---------- RAKHI PAGE ---------- */
if (document.getElementById('rakhiCanvas')) {
  (function rakhiInit(){
    // DOM
    const canvas = document.getElementById('rakhiCanvas');
    const ctx = canvas.getContext('2d');
    const swatchesEl = document.getElementById('swatches');
    const colorPicker = document.getElementById('colorPicker');
    const sizeRange = document.getElementById('sizeRange');
    const downloadBtn = document.getElementById('downloadButton');
    const randomizeBtn = document.getElementById('randomizeBtn');
    const viewMessageBtn = document.getElementById('viewMessageBtn');

    // default state
    const state = {
      shape:'circle',
      border:'thick',
      color:'#e74c3c',
      size:140
    };

    // color palette
    const palette = ["#e74c3c","#e67e22","#f1c40f","#2ecc71","#27ae60","#16a085","#3498db","#2980b9","#8e44ad","#bd2e7e","#f39c12","#d35400","#7f8c8d","#2c3e50"];
    palette.forEach(c=>{
      const b = document.createElement('button');
      b.className = 'color-swatch';
      b.style.background = c;
      b.title = c;
      b.addEventListener('click', ()=>{
        pickColor(c);
        animateSwatch(b);
      });
      swatchesEl.appendChild(b);
    });

    function pickColor(c){
      state.color = c;
      colorPicker.value = rgbToHex(c);
      render();
    }

    // color picker
    colorPicker.addEventListener('input', (e)=> {
      state.color = e.target.value;
      render();
    });

    // chips (shape & border)
    document.querySelectorAll('.shape-options .chip').forEach(btn=>{
      btn.addEventListener('click', ()=> {
        document.querySelectorAll('.shape-options .chip').forEach(x => x.classList.remove('active'));
        btn.classList.add('active');
        state.shape = btn.dataset.shape;
        animatePreview();
        render();
      });
      if (btn.dataset.shape === state.shape) btn.classList.add('active');
    });

    document.querySelectorAll('.border-options .chip').forEach(btn=>{
      btn.addEventListener('click', ()=> {
        document.querySelectorAll('.border-options .chip').forEach(x => x.classList.remove('active'));
        btn.classList.add('active');
        state.border = btn.dataset.border;
        render();
      });
      if (btn.dataset.border === state.border) btn.classList.add('active');
    });

    // size
    sizeRange.addEventListener('input', ()=> {
      state.size = parseInt(sizeRange.value,10);
      render();
    });

    // randomize
    randomizeBtn.addEventListener('click', ()=>{
      state.shape = randomFrom(['circle','star','flower','mandala']);
      state.border = randomFrom(['thin','thick','dotted','glow']);
      state.color = randomFrom(palette);
      state.size = randomFrom([90,110,130,160,180,200]);
      // update UI
      document.querySelectorAll('.shape-options .chip').forEach(x=>x.classList.toggle('active', x.dataset.shape===state.shape));
      document.querySelectorAll('.border-options .chip').forEach(x=>x.classList.toggle('active', x.dataset.border===state.border));
      colorPicker.value = state.color;
      sizeRange.value = state.size;
      animatePreview();
      render();
    });

    // download
    downloadBtn.addEventListener('click', ()=>{
      // export canvas to PNG
      const link = document.createElement('a');
      link.download = 'rakhi.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      // button feedback animation
      gsap.fromTo(downloadBtn, {scale:0.95}, {scale:1.05, duration:0.12, yoyo:true, repeat:1});
    });

    // view message
    if (viewMessageBtn) viewMessageBtn.addEventListener('click', ()=> {
      gsap.to('.preview-card',{opacity:0, duration:0.25, onComplete: ()=> window.location.href='letter.html'});
    });

    // small helper & animation
    function animateSwatch(el){
      gsap.fromTo(el,{scale:0.9},{scale:1.08,duration:0.28, ease:'back.out(2)'});
    }
    function animatePreview(){
      gsap.fromTo('#rakhiCanvas',{scale:0.9, rotate: '-6deg'},{scale:1, rotate:'0deg', duration:0.5, ease:'elastic.out(1,0.6)'});
    }

    // initial render
    render();

    // ---------- Drawing functions ----------
    function render(){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      // center
      const cx = canvas.width/2, cy = canvas.height/2;
      const size = state.size;
      // background soft glow
      drawGlow(cx,cy,size*0.9);

      // draw shape
      if (state.shape === 'circle') drawCircle(cx,cy,size, state.color);
      if (state.shape === 'star') drawStar(cx,cy,size, state.color);
      if (state.shape === 'flower') drawFlower(cx,cy,size, state.color);
      if (state.shape === 'mandala') drawMandala(cx,cy,size, state.color);

      // border
      drawBorder(cx,cy,size,state.border);
    }

    function drawGlow(x,y,size){
      const grd = ctx.createRadialGradient(x,y,1,x,y,size*0.8);
      grd.addColorStop(0, hexToRgba(state.color,0.35));
      grd.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(x,y,size*0.9,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }

    function drawCircle(x,y,size,color){
      ctx.save();
      // center base
      ctx.beginPath();
      ctx.arc(x,y,size/2,0,Math.PI*2);
      ctx.fillStyle = color;
      ctx.fill();

      // inner detail ring
      ctx.beginPath();
      ctx.arc(x,y,size*0.22,0,Math.PI*2);
      ctx.fillStyle = lighten(color,0.18);
      ctx.fill();

      ctx.restore();
    }

    function drawStar(cx,cy,size,color){
      const spikes = 5;
      const outer = size/2;
      const inner = outer * 0.45;
      let rot = Math.PI/2 * 3;
      let x = cx, y = cy;
      ctx.beginPath();
      ctx.moveTo(cx, cy - outer);
      for (let i = 0; i < spikes; i++) {
        x = cx + Math.cos(rot) * outer;
        y = cy + Math.sin(rot) * outer;
        ctx.lineTo(x, y);
        rot += Math.PI / spikes;

        x = cx + Math.cos(rot) * inner;
        y = cy + Math.sin(rot) * inner;
        ctx.lineTo(x, y);
        rot += Math.PI / spikes;
      }
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();

      // center gem
      ctx.beginPath();
      ctx.arc(cx,cy,outer*0.22,0,Math.PI*2);
      ctx.fillStyle = lighten(color,0.22);
      ctx.fill();
    }

    function drawFlower(cx,cy,size,color){
      const petals = 8;
      const outer = size/2;
      const petalR = outer * 0.55;
      for (let i=0;i<petals;i++){
        const a = (i / petals) * Math.PI*2;
        const px = cx + Math.cos(a) * (outer*0.25);
        const py = cy + Math.sin(a) * (outer*0.25);
        ctx.beginPath();
        ctx.ellipse(px, py, petalR*0.6, petalR*0.95, a, 0, Math.PI*2);
        ctx.fillStyle = color;
        ctx.fill();
      }
      // center
      ctx.beginPath();
      ctx.arc(cx,cy,outer*0.28,0,Math.PI*2);
      ctx.fillStyle = lighten(color,0.25);
      ctx.fill();
    }

    function drawMandala(cx,cy,size,color){
      const rings = 6;
      const outer = size/2;
      for (let r=0;r<rings;r++){
        const radius = outer*(1 - r*0.12);
        ctx.beginPath();
        ctx.arc(cx,cy,radius,0,Math.PI*2);
        ctx.fillStyle = (r%2===0) ? hexToRgba(color, 0.12 + r*0.02) : hexToRgba(lighten(color,0.08), 0.14 + r*0.02);
        ctx.fill();
      }
      // radial dots
      const dots = 16;
      for (let i=0;i<dots;i++){
        const a = (i/dots)*Math.PI*2;
        const rpos = outer*0.72;
        const dx = cx + Math.cos(a)*rpos;
        const dy = cy + Math.sin(a)*rpos;
        ctx.beginPath();
        ctx.arc(dx,dy,outer*0.04,0,Math.PI*2);
        ctx.fillStyle = color;
        ctx.fill();
      }
    }

    function drawBorder(cx,cy,size,style){
      ctx.save();
      const r = size/2;
      if (style === 'thin'){
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#d4af37';
        ctx.beginPath();
        ctx.arc(cx,cy,r+6,0,Math.PI*2);
        ctx.stroke();
      } else if (style === 'thick'){
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#d4af37';
        ctx.beginPath();
        ctx.arc(cx,cy,r+8,0,Math.PI*2);
        ctx.stroke();
      } else if (style === 'dotted'){
        ctx.setLineDash([2,10]);
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#d4af37';
        ctx.beginPath();
        ctx.arc(cx,cy,r+6,0,Math.PI*2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (style === 'glow'){
        ctx.shadowColor = hexToRgba('#d4af37',0.7);
        ctx.shadowBlur = 28;
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#d4af37';
        ctx.beginPath();
        ctx.arc(cx,cy,r+6,0,Math.PI*2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      ctx.restore();
    }

    // ---------- Utilities ----------
    function randomFrom(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
    function hexToRgba(hex, a=1){
      if(hex.startsWith('#')) hex = hex.slice(1);
      if(hex.length===3) hex = hex.split('').map(c=>c+c).join('');
      const r = parseInt(hex.slice(0,2),16);
      const g = parseInt(hex.slice(2,4),16);
      const b = parseInt(hex.slice(4,6),16);
      return `rgba(${r},${g},${b},${a})`;
    }
    function rgbToHex(rgb){
      // pass hex through if already hex
      if (rgb.startsWith('#')) return rgb;
      // rgb like "rgb(233,76,60)"
      const nums = rgb.replace(/[^\d,]/g,'').split(',');
      const hex = nums.map(n => parseInt(n).toString(16).padStart(2,'0')).join('');
      return '#'+hex;
    }
    function lighten(hex, amt){
      // amt between 0-1
      if(hex.startsWith('#')) hex = hex.slice(1);
      if(hex.length===3) hex = hex.split('').map(c=>c+c).join('');
      const r = Math.min(255, Math.round(parseInt(hex.slice(0,2),16) + 255*amt));
      const g = Math.min(255, Math.round(parseInt(hex.slice(2,4),16) + 255*amt));
      const b = Math.min(255, Math.round(parseInt(hex.slice(4,6),16) + 255*amt));
      return `rgb(${r},${g},${b})`;
    }

    // ensure crisp on high-DPI displays
    function resizeCanvasForDPI(){
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = 400, h = 400;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(ratio,0,0,ratio,0,0);
      render();
    }

    window.addEventListener('resize', resizeCanvasForDPI);
    resizeCanvasForDPI();

  })();
}
