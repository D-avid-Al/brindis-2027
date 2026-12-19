export const midnight=Date.parse('2027-01-01T00:00:00-03:00');
export function countdown(now:number) {
 const seconds=Math.max(0,Math.ceil((midnight-now)/1000));
 return [Math.floor(seconds/86400), Math.floor(seconds/3600)%24, Math.floor(seconds/60)%60, seconds%60];
}
export function buenosAiresDay(now=Date.now()){
 return new Date(now-3*3600000).toISOString().slice(0,10)
}

export type ClockSnapshot={now:number;started:boolean};
export function clockSnapshot(now:number):ClockSnapshot { return {now,started:now>=midnight}; }

export function clockResponse(now:number):Response {
 return Response.json(clockSnapshot(now), {headers: {"Cache-Control":"private, no-store, max-age=0", "X-Content-Type-Options":"nosniff"}});
}
