import * as T from 'three'
const radians=T.MathUtils.degToRad
// Tangent frame moving north around the planet. Distance and height are
// compressed independently. Pitch is measured down from the local horizon.
//        arc, height, heading, pitch, field of view, bank
const frames=[
  [-28,  2.6,   0,   1, 53,  0],
  [-23,  4.6,  24,  23, 43, -3],
  [-17,  6.4, -14,  38, 59,  3],
  [ -9,  9.5, -31,  -8, 51,  0],
  [  4, 14,    10,  24, 66, -6],
  [ 17, 23,    44,  13, 48,  0],
  [ 42, 44,    17,   7, 56,  4],
  [ 97, 73,   -22,  28, 62, -5],
  [180,125,    -8,  18, 58,  0],
  [530,205,    24,  33, 66, -7],
  [840,460,    52,  60, 62,  4],
  [1130,1770,  80,  87, 59,  0]
]
function sample(s,k){
  const i=Math.min(10,Math.floor(s)),f=s-i
  const a=frames[Math.max(0,i-1)][k],b=frames[i][k],c=frames[i+1][k],d=frames[Math.min(i+2,11)][k]
  const m=(c-a)*.5,n=(d-b)*.5
  return b+f*(m+f*(3*(c-b)-2*m-n+f*(2*(b-c)+m+n)))
}
const axis=new T.Vector3(1,0,0)
export function pose(camera,s,yaw=0,zoom=1,tilt=0){
  const arc=sample(s,0)/1000
  // Pass on the left of the instrument, with zero lateral velocity at both ends.
  const pass=s<1?Math.sin(s*Math.PI)**2:0
  camera.position.set(27-1.24*pass,1000+sample(s,1),0).applyAxisAngle(axis,-arc)
  camera.quaternion.setFromAxisAngle(axis,-arc)
  camera.rotateY(-radians(sample(s,2)+yaw))
  camera.rotateX(-radians(sample(s,3)+tilt))
  camera.rotateZ(radians(sample(s,5)))
  camera.fov=sample(s,4)
  camera.zoom=zoom
  camera.near=Math.max(.003,(sample(s,1)-5)*.001)
  // Shift the frame on wide displays to keep the globe clear of the story.
  const offset=T.MathUtils.smoothstep(s,10,11)*T.MathUtils.smoothstep(camera.aspect,1.1,1.55)
  const narrow=1-T.MathUtils.smoothstep(camera.aspect,.94,1.36)
  const centre=.22*narrow*(1-T.MathUtils.smoothstep(s,10,11))
  camera.setViewOffset(camera.aspect,1,-.145*camera.aspect*offset+centre,0,camera.aspect,1)
  camera.updateMatrixWorld()
}
// Place each demonstration once in world space. Moving the eye never moves it.
export function station(i,depth,x=.25,y=0){
  const eye=new T.PerspectiveCamera(48,1.7)
  pose(eye,i)
  return new T.Vector3(x*depth,y*depth,-depth).applyMatrix4(eye.matrixWorld)
}
