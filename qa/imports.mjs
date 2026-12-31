// Mirror the import map in game/index.html. No npm install or external URLs.
export function resolve(name,context,next){
 if(name==='three')return {url:new URL('../game/vendor/three.module.min.js',import.meta.url).href,shortCircuit:true};
 return next(name,context)
}
