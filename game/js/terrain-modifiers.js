export const TERRAIN_MODIFIERS_6 = [
  {id:'.',name:'Salt paving',cost:1,color:'#547575'},
  {id:'H',name:'Rise',cost:2,color:'#20cfb4'},
  {id:'C',name:'Bulwark',cost:1,color:'#ff9346'},
  {id:'~',name:'Undertow',cost:Infinity,color:'#103445'},
  {id:'=',name:'Span',cost:1,color:'#c39862'},
  {id:'G',name:'Port arch',cost:1,color:'#ffe39b'}
]
export const terrain = Object.fromEntries(TERRAIN_MODIFIERS_6.map(t=>[t.id,t]))
