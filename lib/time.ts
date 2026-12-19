export const midnight=Date.parse('2027-01-01T00:00:00-03:00');
export function countdown(now:number) {
 const seconds=Math.max(0,Math.ceil((midnight-now)/1000));
 return [Math.floor(seconds/86400), Math.floor(seconds/3600)%24, Math.floor(seconds/60)%60, seconds%60];
}
export function buenosAiresDay(now=Date.now()){
 return new Date(now-3*3600000).toISOString().slice(0,10)
}
