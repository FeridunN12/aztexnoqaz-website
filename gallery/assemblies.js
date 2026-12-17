// The original GLBs batch unrelated solids by material. Split only index
// buffers so casting, hinge, lettering, LCD and keys keep their exact UVs.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { partitions } from "./partitions.js?v=20261217-motion1";

const V = THREE.Vector3;
const tau = 2 * Math.PI;
function ease(a,b,x) {
  const u = Math.min(1, Math.max(0, (x-a)/(b-a)));
  return u*u*(3-2*u);
}
function group(parent, name, x=0, y=0, z=0) {
  const g = new THREE.Group();
  g.position.set(x,y,z);
  g.name = name;
  parent.add(g);
  return g;
}

// All engineering coordinates below refer to the film's local modelling
// space, in millimetres. They are illustrative, never service dimensions.
export function articulate(source, file, fit, center) {
  const root = new THREE.Group();
  root.name = source.name;
  root.scale.setScalar(fit/1000);
  root.position.copy(center).multiplyScalar(-fit);
  const pivot = file === "macbat-5" ? [-98,0,17.7] : [112,0,46];
  const parts = { fixed: group(root,"Chassis"), inside: group(root,"Mechanism") };
  const registry = partitions[file];
  const offset = source.position.clone().multiplyScalar(1000);
  const scale = source.scale.clone().multiplyScalar(1000);
  const frontZ = file === "macbat-5" ? 16.4 : 44;
  const meshes = [];
  source.traverse(m => { if (m.isMesh) meshes.push(m); });
  for (const mesh of meshes) {
    const geo = mesh.geometry;
    const plan = registry[mesh.material.name];
    const buckets = new Map();
    if (Array.isArray(plan)) {
      const coordinates = geo.getAttribute("position");
      const z = i => coordinates.getZ(i) * scale.z + offset.z;
      const ids = geo.index.array;
      for (let i=0; i<ids.length; i+=3) {
        let slot = "fixed";
        for (const [from,to,part] of plan) {
          if (i>=from && i<to) { slot=part; break; }
        }
        // The exterior-only castings have a filled face beneath the lid.
        // Keep the bevelled perimeter and expose the recessed tray underneath.
        if (slot === "shell") slot = Math.min(z(ids[i]),z(ids[i+1]),z(ids[i+2])) > frontZ ? "front" : "fixed";
        if (!buckets.has(slot)) buckets.set(slot,[]);
        buckets.get(slot).push(ids[i], ids[i+1], ids[i+2]);
      }
    } else buckets.set(plan || "fixed", null);
    for (const [slot, ids] of buckets) {
      const frame = parts[slot] ||= group(root,slot,...(slot === "door" ? pivot : []));
      let solid = mesh;
      if (ids) {
        const part = new THREE.BufferGeometry();
        for (const [key,attr] of Object.entries(geo.attributes)) part.setAttribute(key,attr);
        part.setIndex(ids);
        solid = new THREE.Mesh(part,mesh.material);
        solid.name = mesh.name;
      }
      solid.scale.copy(scale);
      solid.position.copy(offset).sub(frame.position);
      frame.add(solid);
    }
  }
  if (parts.bolts) parts.bonnet.add(parts.bolts);
  parts.inside.visible = false;
  return { root, parts, file, fraction: 0 };
}

const materials = new Map();
const finishes = {
  satin: [0xbfc6ca,.87,.31], nickel: [0xd8dada,.95,.20], zinc: [0x818b95,.85,.39],
  gold: [0xe3aa55,.84,.29], bronze: [0xbe7541,.82,.29], steel: [0x4c5761,.82,.33],
  pale: [0xd9dcd9,.18,.39], dark: [0x171e25,.12,.43], seal: [0x101419,.05,.67],
  socket: [0x06090b,.02,.85], tray: [0x46525b,.55,.42], board: [0x095745,.24,.34],
  red: [0x96281b,.06,.36], lead: [0x1e5479,.08,.33], trace: [0x549580,.47,.42]
};
function material(name) {
  if (!materials.has(name)) {
    const [color, metalness, roughness] = finishes[name];
    materials.set(name,new THREE.MeshStandardMaterial({color,metalness,roughness,side:THREE.DoubleSide}));
  }
  return materials.get(name);
}
function solid(root,geo,finish,x,y,z) {
  const m = new THREE.Mesh(geo,material(finish));
  m.userData.detail = true;
  m.position.set(x,y,z);
  root.add(m);
  return m;
}

// Batch rigid details under their own moving parent. Preserve the film's
// original meshes and keep separate moving assemblies independent.
function batchDetails(root) {
  const batches=new Map();
  root.traverse(m=>{
    if (!m.isMesh || !m.userData.detail) return;
    const key=[m.parent.id,m.material.id,Boolean(m.geometry.index)].join("/");
    if(!batches.has(key)) batches.set(key,[]);
    batches.get(key).push(m);
  });
  for (const meshes of batches.values()) {
    if (meshes.length<2) continue;
    const {parent,material}=meshes[0];
    const buffers=meshes.map(m=>{
      m.updateMatrix();
      return m.geometry.applyMatrix4(m.matrix);
    });
    const combined=mergeGeometries(buffers);
    parent.remove(...meshes);
    parent.add(new THREE.Mesh(combined,material));
    buffers.forEach(g=>g.dispose());
  }
}
function block(root,finish,x,y,z,w,h,d) {
  return solid(root,new THREE.BoxGeometry(w,h,d),finish,x,y,z);
}
function cylinder(root,finish,x,y,z,r,h,axis="y",segments=48) {
  const m=solid(root,new THREE.CylinderGeometry(r,r,h,segments),finish,x,y,z);
  if (axis==="z") m.rotation.x=Math.PI/2;
  if (axis==="x") m.rotation.z=Math.PI/2;
  return m;
}
function rim(root,finish,x,y,z,r,wire,axis="y") {
  const m=solid(root,new THREE.TorusGeometry(r,wire,10,64),finish,x,y,z);
  if (axis==="y") m.rotation.x=Math.PI/2;
  if (axis==="x") m.rotation.y=Math.PI/2;
  return m;
}
function cable(root,finish,points,diameter,steps=36) {
  const path = new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
  return solid(root,new THREE.TubeGeometry(path,steps,diameter/2,8,false),finish,0,0,0);
}
function screw(root,x,y,z,r=2.3) {
  cylinder(root,"socket",x,y,z,r*1.3,1,"z",24);
  cylinder(root,"satin",x,y,z+.7,r,1.3,"z",24);
  cylinder(root,"dark",x,y,z+1.4,r*.56,.22,"z",6);
}
function panel(root,finish,x,y,z,w,h,d,r,lip=0) {
  function outline(a,b,c) {
    const path=new THREE.Shape();
    path.moveTo(-a+c,-b); path.lineTo(a-c,-b); path.quadraticCurveTo(a,-b,a,-b+c);
    path.lineTo(a,b-c); path.quadraticCurveTo(a,b,a-c,b);
    path.lineTo(-a+c,b); path.quadraticCurveTo(-a,b,-a,b-c);
    path.lineTo(-a,-b+c); path.quadraticCurveTo(-a,-b,-a+c,-b);
    return path;
  }
  const shape=outline(w/2,h/2,r);
  if (lip) shape.holes.push(outline(w/2-lip,h/2-lip,Math.max(1,r-lip)));
  return solid(root,new THREE.ExtrudeGeometry(shape,{depth:d,bevelSegments:2,
    bevelSize:.35,bevelThickness:.3,curveSegments:5}),finish,x,y,z);
}
// Reuse the study's actual component geometry, never its simplified case.
function insertStudy(root,study,pattern,scale,origin) {
  const tray=group(root,"Original internal parts",...origin);
  tray.scale.setScalar(scale);
  study.updateMatrixWorld(true);
  study.traverse(mesh=>{
    if (!mesh.isMesh || !pattern.test(mesh.userData.name||mesh.name)) return;
    const part=mesh.clone(false);
    mesh.matrixWorld.decompose(part.position,part.quaternion,part.scale);
    tray.add(part);
  });
  return tray;
}
function circuit(root,x,y,z,w,h) {
  panel(root,"board",x,y,z,w,h,1.6,2);
  for (let i=0;i<8;i++) {
    const X=x-w*.39+i*w*.109;
    block(root,"trace",X,y,z+1.65,.42,h*.80,.12);
    block(root,"trace",X+3,y-h*.28+i*.5,z+1.65,6,.45,.12);
    for (const s of [-1,1]) {
      block(root,"gold",X,y+s*h*.39,z+1.8,2.1,2.4,.4);
      block(root,"dark",X,y+s*h*.39,z+2,1.3,1.1,.42);
    }
  }
  for (let i=-1;i<=1;i++) {
    const X=x+i*w*.303;
    block(root,"dark",X,y,z+3.1,w*.17,h*.39,2.9);
    for (let j=-2;j<=2;j++) {
      for (let s of [-1,1]) block(root,"satin",X+j*w*.03,y+s*h*.219,z+2,.85,h*.11,.62);
    }
  }
}

// The two correctors hinge on opposite sides. Everything on the exterior
// moves rigidly with the lid, including the original display and artwork.
function enclosure({parts:p,file}, study) {
  const plum = file === "macbat-5";
  const [w,h,y,z,side] = plum ? [191,178,108.5,17.7,-1] : [220,169,100,46,1];
  const body=p.inside;
  const pivot=p.door.position.x;
  const lid=group(p.door,"Inner lid",-pivot,y,0);
  panel(body,"tray",0,y,z-48,w-8,h-8,3,13);
  panel(body,"zinc",0,y,z-45,w-5,h-5,44,13,7);
  panel(body,"seal",0,y,z-1.6,w-9,h-9,1.1,10,3.8);
  panel(body,"nickel",0,y,z-.8,w-15,h-15,1,9,1.45);
  panel(lid,"dark",0,0,-1,w-13,h-13,1.2,12,4);
  panel(lid,"tray",0,0,-4,w-24,h-25,4,8);
  panel(lid,"steel",0,12,-7,w-45,h-67,4,6);
  // Rear of the display module, metal retaining rails and ribbon connector.
  panel(lid,"zinc",0,15,-9,w-61,h-87,2,4,2.4);
  panel(lid,"dark",0,15,-8.8,w-67,h-93,2,3);
  for (const sign of [-1,1]) {
    block(lid,"nickel",sign*(w/2-18),0,-5,2,h-50,2);
    for(const sy of [-1,1]) {
      const x=sign*(w/2-16), yy=sy*(h/2-16);
      cylinder(body,"zinc",x,y+yy,z-23,5.7,41,"z");
      rim(body,"satin",x,y+yy,z-2,3.9,.85,"z");
      cylinder(body,"socket",x,y+yy,z-2.2,3.3,1,"z");
      cylinder(lid,"steel",x,yy,-4.7,4.6,2,"z");
      cylinder(lid,"nickel",x,yy,-6.5,2.45,3.8,"z");
    }
  }
  const lidPCB=group(lid,"Display interface",0,-h/2+34,-5);
  lidPCB.rotation.y=Math.PI;
  circuit(lidPCB,0,0,0,w*.5,19);
  for (let i=0;i<8;i++) block(lid,"gold",-11+i*3,-h/2+55,-9.6,2.5,26,1);
  block(lid,"seal",0,-h/2+43,-10,28,5,4);
  // Die-cast hinge knuckles, pin and supports.
  for(const yy of [-1,1]) {
    const Y=y+yy*47;
    cylinder(body,"steel",pivot,Y,z,4.3,37);
    for (const sign of [-1,1]) {
      cylinder(body,"satin",pivot,Y+sign*13,z,5.6,9);
      block(body,"zinc",pivot-side*5,Y+sign*13,z-2,12,9,6);
    }
    cylinder(lid,"zinc",pivot,Y-y,0,5.75,16);
    block(lid,"pale",pivot-side*5,Y-y,3,14,16,6);
  }
  if (plum) {
    insertStudy(body,study,/^MACBAT (battery carrier|cell end cap|connection guard|lower connection board|protected connector block|pulse terminal|supply battery|terminal screw)/,99,[5,19,-9.7]);
    for (let i=0;i<3;i++) {
      const x=5+(-.53+i*.4)*99;
      for(const sign of [-1,1]){
        rim(body,"steel",x,140+sign*22,-2.77,15.2,.7);
        cylinder(body,"dark",x,140+sign*28,-2.77,9,1.8);
      }
      cylinder(body,"nickel",x,169,-2.77,5,2.4);
      block(body,"dark",x,139,12.6,9,1.3,1);
      block(body,"dark",x,156,12.6,7,1.3,1);
      block(body,"dark",x,156,12.6,1.3,7,1);
    }
    block(body,"board",34,93,-5,40,12,4);
    block(body,"dark",38,95,0,13,9,7);
    for(let i=0;i<4;i++)block(body,"gold",15+i*4.2,93,-2.4,2,6,1.1);
    cable(body,"red",[[-49,169,0],[-35,178,3],[5,175,2],[49,170,3],[62,119,-4],[38,97,2]],2.6);
    cable(body,"dark",[[30,168,0],[53,174,3],[67,138,4],[63,92,3],[31,74,1]],2.5);
    for (const x of [-44.5,-15.8,13.9,43.6]) {
      block(body,"zinc",x,77,9.3,17,17,.8);
      block(body,"steel",x,79,10,14,9,1);
      for (let j=-1;j<=1;j++){
        cylinder(body,"socket",x+j*4.5,79,10.6,1.7,.6,"z",16);
        cylinder(body,"gold",x+j*4.5,79,11,1,.6,"z",12);
        block(body,"steel",x+j*4.5,71,10,2,2,1);
      }
    }
    for (let i=0;i<10;i++) {
      const x=-56.38+i*7.227;
      block(body,"steel",x,48.7,5.5,2.7,.55,1).rotation.z=i*.65;
      cylinder(body,"socket",x,42,4,1.7,1.8,"z",16);
      if (i%2===0) {
        cable(body,i%4?"lead":"dark",[[x-3,29,-5],[x-1,33,3],[x,38,5],[x,42,4]],2.1);
        block(body,"nickel",x,39,5,2.3,3,2);
      }
    }
  } else {
    insertStudy(body,study,/^EK280 (battery compartment cover|battery cover screw|documented lower terminal|internal terminal backplate|main circuit board|terminal contact)/,126,[0,11,1]);
    circuit(body,0,91,21,144,31);
    for(const s of [-1,1]) {
      block(body,"dark",s*45,143,33,45,2,2);
      block(body,"steel",s*45,151,33,40,1.8,2);
      for(let j=0;j<4;j++) cylinder(body,"satin",s*82,71+j*10,26,3,8,"z",16);
      screw(body,s*77,111,22);
      cable(body,s>0?"red":"dark",[[s*55,116,22],[s*76,110,30],[s*79,82,35],[s*60,64,28],[s*44,48,24]],3);
    }
    for (let i=0;i<20;i++) {
      const x=-74.34+7.686*i;
      cylinder(body,"steel",x,42.5,23.5,1.65,1.7,"z",12);
      block(body,"dark",x,42.5,24.5,2.6,.6,.25).rotation.z=i*.47;
    }
    for (const [x,yy] of [[-45,146],[38,146],[38,81]]) {
      for(let j=0;j<5;j++)block(body,"tray",x-12+j*6,yy-11,33.2,3.8,6,1);
      screw(body,x+22,yy,33);
    }
    for (let i=0;i<11;i++) block(body,"gold",-65+13*i,68,22,6,2.5,1.1);
  }
  // The flexible loom bridges the hinge. Its fixed axis follows the pin.
  for(let i=0;i<5;i++) {
    const Y=y-12+3.4*i;
    cable(body,["dark","red","gold","lead","dark"][i],[
      [side*(w*.30),Y,z-22],[side*(w*.4),Y,z-16],[pivot-side*8,Y,z-6],[pivot,Y,z]],2.8);
    cable(lid,["dark","red","gold","lead","dark"][i],[
      [pivot,Y-y,0],[pivot-side*12,Y-y,-8], [side*(w*.34),Y-y-30,-10], [side*(w*.23),-h/2+34+i,-10]],2.8);
  }
  return u=>{
    p.front.visible = u === 0;
    lid.visible = u>0;
    p.door.rotation.y = side * (plum ? 2.64 : 2.58) * ease(.025,1,u);
  };
}

function spring(root,x,y,z,r,h,turns,gauge) {
  const points=[];
  for(let i=0;i<=turns*18;i++) {
    const t=i/(turns*18);
    points.push([x+r*Math.cos(t*tau*turns),y+t*h,z+r*Math.sin(t*tau*turns)]);
  }
  return cable(root,"nickel",points,gauge,turns*36);
}

function valve({parts:p,file},study) {
  const regulator=file==="erg-h1";
  const base=regulator?128:55;
  const radius=regulator?43:27;
  const mechanism=group(p.inside,"Moving spring and seat");
  const underside=group(p.bonnet,"Bonnet lining",0,base,0);
  const height=regulator?82:42;
  cylinder(mechanism,"tray",0,base+.6,0,radius,1.9);
  rim(mechanism,"seal",0,base+1.6,0,radius-1,1.5);
  rim(underside,"steel",0,-.8,0,radius,1.4);
  cylinder(underside,"dark",0,-1,0,radius-1,1.7);
  rim(underside,"satin",0,-2,0,radius*.68,1.2);
  if(regulator) {
    insertStudy(mechanism,study,/^ERG_SECTION /,81.5,[0,19,0]);
    rim(mechanism,"gold",0,134,0,32,.92);
    cylinder(mechanism,"gold",0,143,0,7,8);
    cylinder(mechanism,"nickel",0,166,0,4.6,47);
    rim(mechanism,"steel",0,195,0,12.5,.9);
    cylinder(mechanism,"steel",0,200,0,9.5,5, "y",6);
  } else {
    cylinder(mechanism,"seal",0,57.5,0,23,2.1);
    cylinder(mechanism,"gold",0,59,0,18,2.4);
    rim(mechanism,"nickel",0,60.1,0,15.7,.8);
    cylinder(mechanism,"steel",0,63,0,11,5);
    cylinder(mechanism,"nickel",0,75,0,5.5,24);
    spring(mechanism,0,65,0,8.8,24,7,1.65);
    cylinder(mechanism,"gold",0,90,0,9.8,2);
    cylinder(mechanism,"satin",0,92,0,5,3);
  }
  const fixtures=group(p.bolts,"Captive threads");
  for(let i=0; i<(regulator?8:4);i++){
    const a=i*tau/8;
    const x=regulator?47.4*Math.cos(a):((i&1)?26.9:-26.9);
    const z=regulator?47.4*Math.sin(a):((i&2)?26.4:-26.4);
    const r=regulator?2.45:2.9;
    cylinder(fixtures,"steel",x,base+2,z,r,regulator?18:13);
    for(let j=0;j<6;j++)rim(fixtures,"nickel",x,base-3-j*.65,z,r,.23);
    cylinder(mechanism,"socket",x,base+1,z,r+.5,.7);
    rim(mechanism,"satin",x,base+1,z,r+.7,.4);
  }
  return u=>{
    fixtures.visible=underside.visible=u>0;
    p.bolts.position.y = ease(0,.27,u)*(regulator?9:6);
    p.bonnet.position.y = height*ease(.13,1,u);
    if (regulator) {
      // The spring is captive in the closed bonnet. Let it expand from the
      // lower seat as the upper housing clears the spring washer.
      mechanism.scale.y=.74+.26*ease(0,39,p.bonnet.position.y);
      mechanism.position.y=base*(1-mechanism.scale.y);
    }
  };
}

function ballValve({parts:p,root}) {
  // Retain the supplied welded CAD body and handle. A moving section plane
  // passes through the casting, keeping the flanges and the stem intact.
  const body=p.welded.children[0];
  const cut = new THREE.Plane(new V(0,0,-1),0);
  const height = new THREE.Plane(new V(0,1,0),-(root.position.y+root.scale.y*157));
  const outer=body.material;
  const sectionFinish=outer.clone();
  sectionFinish.side=THREE.DoubleSide;
  sectionFinish.clippingPlanes=[cut,height];
  sectionFinish.clipIntersection=true;
  const section=group(p.inside,"Ball and seats",0,92.5,0);
  const profile=[];
  const extent=Math.sqrt(46*46-31*31);
  for(let i=0;i<=44;i++){
    const d=extent*(2*i/44-1);
    profile.push(new THREE.Vector2(Math.sqrt(46*46-d*d),d));
  }
  profile.push(new THREE.Vector2(31,-extent));
  const ball=solid(section,new THREE.LatheGeometry(profile,96),"nickel",0,0,0);
  ball.rotation.z=Math.PI/2;
  // A cut edge follows the welded body's existing meridian. A half-liner
  // extends behind it so the metal still has thickness at oblique angles.
  const contour=[[0,56.2],[7.5,56.3],[12,55.6],[16.6,54.4],[21,52.9],[25,51],
    [29.3,48.8],[33.2,46.2],[36.8,43.4],[40,42.2],[55,42.2],[60,42],[65,41.4],
    [70,40.4],[74.5,39.3],[79,38.6],[84,38.2],[89,38]];
  const perimeter=[...contour.slice(1).reverse().map(([x,r])=>[-x,r]),...contour];
  const inner=perimeter.map(([x,r])=>new THREE.Vector2(r-3.1,x));
  const barrel=solid(section,new THREE.LatheGeometry(inner,56,Math.PI/2,Math.PI),"steel",0,0,0);
  barrel.rotation.z=-Math.PI/2;
  for (const side of [-1,1]) {
    const rimPath=new THREE.Shape(perimeter.map(([x,r])=>new THREE.Vector2(x,side*r))
      .concat([...perimeter].reverse().map(([x,r])=>new THREE.Vector2(x,side*(r-3.1)))));
    solid(section,new THREE.ExtrudeGeometry(rimPath,{depth:.65,bevelEnabled:false}),"gold",0,0,-.8);
  }
  for (const sign of [-1,1]) {
    const x=sign*38;
    for(const [offset,finish,r,thickness] of [[-4,"seal",33,3],[2,"gold",35,3.8],[8,"satin",35,2.4],[13,"steel",34,2]]) {
      rim(section,finish,x+sign*offset,0,0,r,thickness,"x");
    }
    const liner=new THREE.CylinderGeometry(32,32,63,64,1,true,Math.PI/2,Math.PI);
    solid(section,liner,"zinc",sign*84,0,0).rotation.z=Math.PI/2;
  }
  cylinder(section,"gold",0,52,0,11,17);
  rim(section,"seal",0,53,0,11.3,1.5);
  cylinder(section,"steel",0,62,0,9,16);
  return u=>{
    body.material = u>0 ? sectionFinish : outer;
    cut.constant=root.position.z + root.scale.z*(61-61*ease(.02,.98,u));
  };
}

function meter({parts:p}) {
  const box=p.inside;
  const liner=group(p.hood,"Inner crimp",0,112,0);
  cylinder(liner,"steel",0,0,0,54,1);
  block(box,"steel",0,119,0,187,4,122);
  block(box,"dark",0,121,0,181,3,118);
  for (const side of [-1,1]) {
    block(box,"zinc",side*78,136,-30,6,28,12);
    cylinder(box,"gold",side*78,154,-30,5,4,"y",6);
    block(box,"satin",side*20,138,7,5,34,8);
    cylinder(box,"steel",side*20,154,7,6,11,"x");
  }
  block(box,"steel",-13,156,8,47,19,6);
  cylinder(box,"satin",-27,164,9,4,21,"z");
  for(const s of [-1,1]) {
    const x=s*48;
    cylinder(box,"zinc",x,127,0,41,20);
    rim(box,"seal",x,136,0,39,2.4);
    cylinder(box,"dark",x,138,0,35,3);
    for(let i=0;i<4;i++) rim(box,"steel",x,140,0,16+4.4*i,1.15);
    cylinder(box,"satin",x,141,0,16,5);
    cylinder(box,"gold",x,146,0,5,8, "y",6);
    cylinder(box,"steel",x,152,0,3.5,9);
    block(box,"gold",s*26,156,0,53,3.5,6);
    cylinder(box,"zinc",x,158,0,4.5,2);
    for (let j=0;j<8;j++){
      const a=j*tau/8;
      cylinder(box,"satin",x+37*Math.sin(a),138,37*Math.cos(a),2.2,3,"y",6);
    }
    for (const t of [-1,1]) {
      cylinder(box,"satin",s*84,132,49*t,4,29);
      cylinder(box,"gold",s*84,145,49*t,6,4,"y",6);
    }
  }
  block(box,"zinc",0,150,-30,165,5,13);
  cylinder(box,"nickel",0,155,0,5,60,"z");
  for (const [x,y,z,r,teeth] of [[0,155,20,16,24],[-27,164,20,11,16]]){
    cylinder(box,"gold",x,y,z,r,6,"z");
    for(let j=0;j<teeth;j++){
      const a=j*tau/teeth;
      block(box,"gold",x+r*Math.cos(a),y+r*Math.sin(a),z,3.2,2,5.9).rotation.z=a;
    }
    cylinder(box,"steel",x,y,z+3,r*.72,1.1,"z");
    cylinder(box,"nickel",x,y,z+5,4,3,"z");
    for(let j=0;j<6;j++){
      const a=j*tau/6;
      cylinder(box,"socket",x+r*.5*Math.cos(a),y+r*.5*Math.sin(a),z+3.6,r*.12,.3,"z",16);
    }
  }
  for (const side of [-1,1]) {
    cylinder(liner,"zinc",side*64,-1,0,20,4);
    rim(liner,"seal",side*64,-3,0,15,1.4);
  }
  return u=>{
    liner.visible=u>0;
    p.hood.position.y=99*ease(0,1,u);
  };
}

export function prepareOpening(rig,study) {
  const move = rig.parts.door ? enclosure(rig,study) :
    rig.parts.bonnet ? valve(rig,study) : rig.parts.hood ? meter(rig) : ballValve(rig);
  batchDetails(rig.root);
  rig.setOpen = value=>{
    rig.parts.inside.visible=value>0;
    move(value);
  };
  rig.setOpen(0);
}
