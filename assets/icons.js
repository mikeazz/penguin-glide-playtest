/* Shared artwork for world pickups, reward indicators, and HUD symbols. */
(() => {
  'use strict';
  function drawCoinSymbol(c,size=1){c.save();c.scale(size,size);c.fillStyle='#f5a900';c.beginPath();c.ellipse(0,0,11,14,0,0,Math.PI*2);c.fill();c.strokeStyle='#fff0a6';c.lineWidth=2;c.stroke();c.fillStyle='#fff0a6';c.beginPath();c.ellipse(-3,-2,2,6,-.2,0,Math.PI*2);c.fill();c.restore();}
  function drawPowerupSymbol(c,type,size=1){
    c.save();c.scale(size,size);
    if(type==='shield'){
      c.beginPath();c.moveTo(0,-15);c.lineTo(11,-11);c.lineTo(10,1);c.quadraticCurveTo(8,9,0,15);c.quadraticCurveTo(-8,9,-10,1);c.lineTo(-11,-11);c.closePath();c.fillStyle='#f3fcff';c.fill();c.strokeStyle='#236c91';c.lineWidth=2;c.stroke();
      c.beginPath();c.moveTo(-5,0);c.lineTo(-1,4);c.lineTo(6,-5);c.strokeStyle='#43a6d4';c.lineWidth=2.5;c.lineCap='round';c.lineJoin='round';c.stroke();
    }else if(type==='magnet'){
      // Standalone sideways magnet with a fine dark contour and colored poles.
      c.beginPath();c.moveTo(10,-12);c.lineTo(-3,-12);c.arc(-3,0,12,-Math.PI/2,Math.PI/2,true);c.lineTo(10,12);c.lineTo(10,5);c.lineTo(-3,5);c.arc(-3,0,5,Math.PI/2,Math.PI*1.5,false);c.lineTo(10,-5);c.closePath();c.fillStyle='#f7fbfc';c.fill();c.strokeStyle='#1d2a32';c.lineWidth=1.35;c.stroke();
      c.beginPath();c.rect(6,-13,7,8);c.fillStyle='#ed4a5a';c.fill();c.strokeStyle='#1d2a32';c.lineWidth=1.15;c.stroke();
      c.beginPath();c.rect(6,5,7,8);c.fillStyle='#4b84f0';c.fill();c.stroke();
    }
    c.restore();
  }

  window.PenguinIcons=Object.freeze({drawCoinSymbol,drawPowerupSymbol});
})();
