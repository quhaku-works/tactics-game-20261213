let context
export let muted=false
export function toggleMute(){muted=!muted;blip(660)}
export function blip(hz=390){
  if(muted||!window.AudioContext)return
  context??=new AudioContext()
  const osc=context.createOscillator(), gain=context.createGain()
  osc.frequency.value=hz
  gain.gain.setValueAtTime(.055,context.currentTime)
  gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+.13)
  osc.connect(gain).connect(context.destination)
  osc.start()
  osc.stop(context.currentTime+.14)
}
