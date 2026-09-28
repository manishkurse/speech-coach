// Stored results keep their original rubric. Convert only their score fields at the API boundary.
export function scoresOutOfTen<T extends object>(result:T, rubricVersion:string):T {
 if(rubricVersion.endsWith('-score10'))return result;
 const value=structuredClone(result) as Record<string,unknown>;
 const scale=(item:Record<string,unknown>)=>{if(typeof item.score==='number')item.score*=2;};
 scale(value);
 for(const key of ['structure','language','substance','delivery']){
  const item=value[key];if(item&&typeof item==='object')scale(item as Record<string,unknown>);
 }
 if(value.dimensions&&typeof value.dimensions==='object'){
  for(const item of Object.values(value.dimensions)){if(item&&typeof item==='object')scale(item as Record<string,unknown>);}
 }
 return value as T;
}
