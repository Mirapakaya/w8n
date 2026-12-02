import{MemoryStorage as t}from"./Ls_wMuv_.js";import{OPFSStorage as r}from"./DzTYPNO2.js";async function o(i){if(await r.isAvailable())return r.init();if(await t.isAvailable())return t.init(i||0);throw"no storage method is available"}function m(i,a){return new File([i],i.name,{type:a})}export{o as init,m as retype};
//# sourceMappingURL=CDEg9oil.js.map
