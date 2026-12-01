// Reported evaluations from the supplied model cards. Percentages are rounded;
// they are not confidence intervals or cross-suite rankings.
export const fimMetrics = [
  ["overall", "Overall", 600], ["python", "Python", 180],
  ["typescript", "TypeScript", 180], ["javascript", "JavaScript", 120],
  ["cpp", "C++", 120], ["short", "Short holes", 335], ["long", "Long holes", 265],
];
const fimRow = (name, active, values, highlight = false) => ({ name, detail: `${active}B active`, highlight, values: Object.fromEntries(fimMetrics.map(([key], i) => [key, values[i]])) });
export const fim = [
  fimRow("Quark 12B v0.8-nes", 2.5, [60.7,68.3,61.1,41.7,67.5,69.6,49.4], true),
  fimRow("Qwen2.5-Coder-14B Base",14.7,[60.5,68.9,58.9,47.5,63.3,71.6,46.4]),
  fimRow("Quark 12B v0.7",2.5,[59.8,67.2,57.2,46.7,65.8,70.4,46.4]),
  fimRow("Qwen2.5-Coder-7B Base",7.6,[54.7,62.2,56.7,38.3,56.7,63,44.2]),
  fimRow("Mellum2 12B Base",2.5,[54.5,64.4,54.4,35,59.2,63.6,43]),
  fimRow("Quark 1.5B v0.5",1.5,[52.2,65.6,49.4,38.3,50,62.4,39.2]),
  fimRow("DeepSeek-Coder-V2-Lite Base",2.4,[47,53.3,50,38.3,41.7,58.2,32.8]),
  fimRow("Qwen2.5-Coder-1.5B Base",1.5,[36.3,47.2,37.8,24.2,30,43.9,26.8]),
];
export const nesMetrics = [["overall", "Overall",702],["edit", "Exact edit",498],["quiet", "Quiet / no edit",204]];
export const nes = [
  {name:"Quark v0.8-nes · BF16",highlight:true,values:{overall:46.4,edit:28.7,quiet:89.7}},
  {name:"Quark v0.8-nes · Q4_K_M",values:{overall:46.6,edit:28.5,quiet:90.7}},
  {name:"Do-nothing baseline",values:{overall:29.1,edit:0,quiet:100}},
  {name:"Quark v0.7 · no NES training",values:{overall:0.4,edit:0.2,quiet:1}},
];
export const hadronMetrics = [["one","pass@1",236],["four","pass@4",236]];
export const hadronHeldout = [
  {name:"Hadron Mellum2.1 SFT2",highlight:true,values:{one:79,four:87.7}},
  {name:"Mellum2.1 Thinking · base",values:{one:78.1,four:88.1}},
  {name:"Hadron SFT1 · rejected pilot",values:{one:54.8,four:78}},
  {name:"Qwen3.5-4B · prior base",values:{one:53.7,four:69.1}},
];
export const hadronIntegration = [
  {name:"Hadron Mellum2.1 SFT2",highlight:true,values:{one:89.4,four:96.2}},
  {name:"Mellum2.1 Thinking · base",values:{one:96.2,four:100}},
  {name:"Hadron SFT1 · rejected pilot",values:{one:62.5,four:84.6}},
  {name:"Qwen3.5-4B · prior base",values:{one:55.8,four:76.9}},
];
