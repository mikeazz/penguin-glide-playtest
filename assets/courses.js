/* Authored expeditions: distances are game metres; routes are intentional. */
(() => {
  const tunnel=(at,route)=>({at,type:'tunnel',route});
  window.PenguinCourses=Object.freeze([
    {id:'iceways',name:'1 · Beneath the Ice',length:1000,speed:420,under:2,roof:0,destination:'Crystal Cavern',description:'Find the Crystal Cavern. Duck through the ice passages and seek three expedition crystals. Route goals earn extra stars.',chapters:[{at:0,name:'Frozen Entrance'},{at:300,name:'The Low Galleries'},{at:650,name:'Crystal Passage'}],markers:[{at:130,rise:22},{at:420,rise:22},{at:830,rise:22}],events:[tunnel(100,'under'),{at:240,type:'block'},tunnel(390,'under'),{at:530,type:'snowball'},{at:650,type:'block'},tunnel(800,'under')]},
    {id:'skyline',name:'2 · Skyline Route',length:1500,speed:380,under:0,roof:2,description:'Reach the summit. Ride two mint roofs for a route star; avoid all hits for another.',events:[tunnel(160,'top'),{at:400,type:'block'},tunnel(650,'top'),{at:920,type:'snowball'},tunnel(1200,'top')]},
    {id:'crossroads',name:'3 · Ice Crossroads',length:1800,speed:420,under:1,roof:1,description:'Reach the crossing. Use both tunnel routes for a star; avoid all hits for another.',events:[tunnel(160,'under'),{at:400,type:'block'},tunnel(650,'top'),{at:950,type:'snowball'},tunnel(1200,'under'),tunnel(1510,'top')]}
  ]);
})();
