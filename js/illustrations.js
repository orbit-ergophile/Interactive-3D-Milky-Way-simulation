'use strict';

// =========================================================================
// 7. ANIMATED 2D CANVAS ILLUSTRATIONS FOR INFO PANEL
// =========================================================================
const illusCanvas = document.getElementById('illus-canvas');
const ictx = illusCanvas.getContext('2d');
const illusStars = [];
for (let i = 0; i < 160; i++) illusStars.push({ a: rand()*Math.PI*2, r: Math.pow(rand(),1.6), z: (rand()-0.5)*2, sz: 0.7+rand()*1.6, phase: rand()*Math.PI*2, warm: rand() });

function drawIllustration(tSec, type) {
  const rect = illusCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(rect.width * dpr), h = Math.round(rect.height * dpr);
  if (illusCanvas.width !== w || illusCanvas.height !== h) { illusCanvas.width = w; illusCanvas.height = h; }
  const cx = w * 0.5, cy = h * 0.5, s = Math.min(w, h);
  ictx.clearRect(0, 0, w, h);
  ictx.fillStyle = 'rgba(200,220,255,0.35)';
  for (let i = 0; i < 26; i++) ictx.fillRect(((illusStars[i].a*73.1)%1)*w, ((illusStars[i].phase*41.7)%1)*h, 1.4, 1.4);

  if (type === 'blackhole') {
    const rx = s*0.44, ry = s*0.14;
    const halo = ictx.createRadialGradient(cx,cy,s*0.08,cx,cy,s*0.52);
    halo.addColorStop(0,'rgba(255,180,70,0.45)'); halo.addColorStop(1,'rgba(0,0,0,0)');
    ictx.fillStyle = halo; ictx.fillRect(0,0,w,h);
    ictx.strokeStyle = 'rgba(255,200,110,0.55)'; ictx.lineWidth = s*0.03;
    ictx.beginPath(); ictx.arc(cx,cy,s*0.21,Math.PI,Math.PI*2); ictx.stroke();
    for (let pass = 0; pass < 2; pass++) {
      if (pass === 1) {
        ictx.fillStyle='#020308'; ictx.beginPath(); ictx.arc(cx,cy,s*0.165,0,Math.PI*2); ictx.fill();
        ictx.strokeStyle='rgba(255,232,165,0.85)'; ictx.lineWidth=s*0.013; ictx.beginPath(); ictx.arc(cx,cy,s*0.172,0,Math.PI*2); ictx.stroke();
      }
      for (let i = 0; i < 55; i++) {
        const ang = (i/55)*Math.PI*2 + tSec*(1.25+(i%5)*0.22);
        if ((pass===0 && Math.sin(ang)>=0) || (pass===1 && Math.sin(ang)<0)) continue;
        const rs = 0.63+(i%7)*0.078, br = 0.45+0.55*(0.5-0.5*Math.cos(ang));
        ictx.fillStyle = `rgba(255,${Math.round(150+br*88)},${Math.round(60+br*105)},${0.4+br*0.5})`;
        ictx.beginPath(); ictx.arc(cx+Math.cos(ang)*rx*rs, cy+Math.sin(ang)*ry*rs, s*(0.015+(i%3)*0.006), 0, Math.PI*2); ictx.fill();
      }
    }
  } else if (type === 'solarsystem') {
    const tilt = 0.44, pls = [
      {r:0.17,spd:2.3,sz:0.022,col:'#c7b8a8'},{r:0.25,spd:1.65,sz:0.029,col:'#e8c488'},
      {r:0.34,spd:1.15,sz:0.032,col:'#58b4ff',moon:true},{r:0.43,spd:0.82,sz:0.026,col:'#e07a5f'},
      {r:0.56,spd:0.48,sz:0.048,col:'#e2b587'},{r:0.70,spd:0.33,sz:0.040,col:'#e8d09a',ring:true}
    ];
    const sg = ictx.createRadialGradient(cx,cy,0,cx,cy,s*0.18);
    sg.addColorStop(0,'#fffbe0'); sg.addColorStop(0.38,'#ffd466'); sg.addColorStop(1,'rgba(255,160,40,0)');
    ictx.fillStyle = sg; ictx.beginPath(); ictx.arc(cx,cy,s*0.18,0,Math.PI*2); ictx.fill();
    ictx.strokeStyle='rgba(130,175,255,0.22)'; ictx.lineWidth=1.2;
    for (const pl of pls) { ictx.beginPath(); ictx.ellipse(cx,cy,s*pl.r*0.68,s*pl.r*0.68*tilt,0,0,Math.PI*2); ictx.stroke(); }
    const drawn = pls.map((pl,i)=>{ const a=tSec*pl.spd+i*1.4; return {pl,px:cx+Math.cos(a)*s*pl.r*0.68,py:cy+Math.sin(a)*s*pl.r*0.68*tilt}; }).sort((a,b)=>a.py-b.py);
    for (const {pl,px,py} of drawn) {
      if (pl.ring) { ictx.strokeStyle='rgba(235,212,162,0.75)'; ictx.lineWidth=s*0.014; ictx.beginPath(); ictx.ellipse(px,py,s*pl.sz*1.9,s*pl.sz*0.7,-0.25,0,Math.PI*2); ictx.stroke(); }
      ictx.fillStyle=pl.col; ictx.beginPath(); ictx.arc(px,py,s*pl.sz,0,Math.PI*2); ictx.fill();
      if (pl.moon) { const ma=tSec*4.5; ictx.fillStyle='#dce6f7'; ictx.beginPath(); ictx.arc(px+Math.cos(ma)*s*0.055,py+Math.sin(ma)*s*0.032,s*0.011,0,Math.PI*2); ictx.fill(); }
    }
  } else if (type === 'pulsar') {
    for (let i = 0; i < 14; i++) {
      const a=(i/14)*Math.PI*2+Math.sin(tSec*0.5+i)*0.08, gx=cx+Math.cos(a)*s*0.16, gy=cy+Math.sin(a)*s*0.13;
      const g=ictx.createRadialGradient(gx,gy,0,gx,gy,s*0.24);
      g.addColorStop(0,i%3===0?'rgba(255,110,80,0.26)':'rgba(85,215,255,0.28)'); g.addColorStop(1,'rgba(0,0,0,0)');
      ictx.fillStyle=g; ictx.beginPath(); ictx.arc(gx,gy,s*0.24,0,Math.PI*2); ictx.fill();
    }
    ictx.save(); ictx.translate(cx,cy); ictx.rotate(tSec*4.2);
    for (let dir=-1; dir<=1; dir+=2) {
      const bg=ictx.createLinearGradient(0,0,dir*s*0.55,0);
      bg.addColorStop(0,'rgba(180,245,255,0.92)'); bg.addColorStop(1,'rgba(80,200,255,0)');
      ictx.fillStyle=bg; ictx.beginPath(); ictx.moveTo(0,0); ictx.lineTo(dir*s*0.56,-s*0.08); ictx.lineTo(dir*s*0.56,s*0.08); ictx.closePath(); ictx.fill();
    }
    ictx.restore();
    const pulse=(tSec*1.4)%1;
    ictx.strokeStyle=`rgba(130,235,255,${(1-pulse)*0.45})`; ictx.lineWidth=1.5;
    ictx.beginPath(); ictx.arc(cx,cy,s*(0.06+pulse*0.34),0,Math.PI*2); ictx.stroke();
    const core=ictx.createRadialGradient(cx,cy,0,cx,cy,s*0.11);
    core.addColorStop(0,'#fff'); core.addColorStop(0.45,'#8cecff'); core.addColorStop(1,'rgba(80,200,255,0)');
    ictx.fillStyle=core; ictx.beginPath(); ictx.arc(cx,cy,s*0.11,0,Math.PI*2); ictx.fill();
  } else if (type.startsWith('nebula')) {
    const pals = { nebula_orion:['rgba(255,100,190,0.34)','rgba(130,150,255,0.30)','rgba(255,175,230,0.25)'], nebula_eagle:['rgba(255,150,75,0.34)','rgba(235,95,130,0.28)','rgba(105,185,235,0.24)'], nebula_carina:['rgba(255,85,150,0.36)','rgba(255,185,90,0.28)','rgba(90,195,255,0.26)'] };
    const pal = pals[type] || pals.nebula_orion;
    for (let i=0; i<16; i++) {
      const a=(i/16)*Math.PI*2+tSec*(0.28+(i%3)*0.12), rad=s*(0.10+(i%4)*0.085), px=cx+Math.cos(a)*rad*1.45, py=cy+Math.sin(a)*rad*0.72, cr=s*(0.20+(i%3)*0.07);
      const g=ictx.createRadialGradient(px,py,0,px,py,cr); g.addColorStop(0,pal[i%pal.length]); g.addColorStop(1,'rgba(0,0,0,0)');
      ictx.fillStyle=g; ictx.beginPath(); ictx.arc(px,py,cr,0,Math.PI*2); ictx.fill();
    }
    for (let i=0; i<22; i++) {
      const st=illusStars[i+30], a=st.a+tSec*0.12;
      ictx.fillStyle=`rgba(235,245,255,${0.55+0.45*Math.sin(tSec*3+st.phase)})`;
      ictx.beginPath(); ictx.arc(cx+Math.cos(a)*st.r*s*0.42,cy+Math.sin(a)*st.r*s*0.28,st.sz*(s/130),0,Math.PI*2); ictx.fill();
    }
  } else if (type === 'cluster') {
    const g=ictx.createRadialGradient(cx,cy,0,cx,cy,s*0.36); g.addColorStop(0,'rgba(255,230,175,0.55)'); g.addColorStop(1,'rgba(0,0,0,0)');
    ictx.fillStyle=g; ictx.beginPath(); ictx.arc(cx,cy,s*0.36,0,Math.PI*2); ictx.fill();
    for (let i=0; i<110; i++) {
      const st=illusStars[i], a=st.a+tSec*0.28, rad=st.r*s*0.40, al=0.35+0.65*(1-st.r);
      ictx.fillStyle=st.warm>0.22?`rgba(255,228,170,${al})`:`rgba(170,215,255,${al})`;
      ictx.beginPath(); ictx.arc(cx+Math.cos(a)*rad,cy+st.z*rad*0.55+Math.sin(a)*rad*0.25,st.sz*(s/145),0,Math.PI*2); ictx.fill();
    }
  } else {
    ictx.save(); ictx.translate(cx,cy); ictx.scale(1,0.62); ictx.rotate(tSec*0.45);
    const cg=ictx.createRadialGradient(0,0,0,0,0,s*0.28); cg.addColorStop(0,'rgba(255,224,145,0.85)'); cg.addColorStop(1,'rgba(0,0,0,0)');
    ictx.fillStyle=cg; ictx.beginPath(); ictx.arc(0,0,s*0.28,0,Math.PI*2); ictx.fill();
    ictx.strokeStyle='rgba(255,225,130,0.85)'; ictx.lineWidth=s*0.05; ictx.lineCap='round';
    ictx.beginPath(); ictx.moveTo(-s*0.18,0); ictx.lineTo(s*0.18,0); ictx.stroke();
    for (let a=0; a<4; a++) {
      const maj=a<2, a0=maj?a*Math.PI:(a-2)*Math.PI+1.55;
      ictx.strokeStyle=maj?'rgba(120,185,255,0.72)':'rgba(120,185,255,0.38)'; ictx.lineWidth=s*(maj?0.03:0.018);
      ictx.beginPath();
      for (let k=0; k<=32; k++) { const f=k/32, r=s*(0.15+f*0.44), th=a0+f*2.4; if(k===0) ictx.moveTo(Math.cos(th)*r,Math.sin(th)*r); else ictx.lineTo(Math.cos(th)*r,Math.sin(th)*r); }
      ictx.stroke();
    }
    ictx.restore();
  }
}
