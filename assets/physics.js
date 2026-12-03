/* Pure jump integration and reach calculations, independent of the DOM. */
(() => {
  'use strict';
  function advanceJump(body,dt,held,duck){for(let remaining=dt;remaining>0&&body.jump>0;){const step=Math.min(remaining,1/240);remaining-=step;if(held&&body.jumps===1&&body.jv>0&&body.jumpHoldBoost>0){const boost=Math.min(body.jumpHoldBoost,1350*step);body.jv+=boost;body.jumpHoldBoost-=boost;}const gravity=body.jv>0?2150:duck?3900:2950;body.jump+=body.jv*step-.5*gravity*step*step;body.jv-=gravity*step;if(body.jump<=0){body.jump=0;body.jv=0;body.jumps=0;body.springJump=false;body.jumpHoldMax=1100;body.jumpHoldBoost=0;}}}
  function jumpClearanceWindow(height,doubleJump=false){let lift=1,velocity=930,boost=240,first=null,lastClear=0;const step=1/240;for(let t=0;t<2&&lift>0;t+=step){if(doubleJump&&t>=.2&&t<.2+step){velocity=1120;lift+=36;boost=0;}if(velocity>0&&boost>0){const amount=Math.min(boost,1350*step);velocity+=amount;boost-=amount;}const gravity=velocity>0?2150:2950;lift+=velocity*step-.5*gravity*step*step;velocity-=gravity*step;if(lift*.7>=height){if(first===null)first=t;lastClear=t;}}return first===null?0:lastClear-first;}
  window.PenguinPhysics=Object.freeze({advanceJump,jumpClearanceWindow});
})();
