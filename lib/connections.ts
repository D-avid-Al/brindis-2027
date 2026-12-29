export type ConnectionView = {
  topic: string;
  name: string;
  cohort: number;
  count: number;
  emails: string[];
  active: boolean;
  simulation?: boolean;
  chatUrl?:string|null;
  canEditLink?:boolean;
  personalOrganizerAccepted?:boolean;
  muralInterestAccepted?:boolean;
};

export function connectionEmail(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const email = input.trim().toLowerCase();
  return email.length <= 254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(email) ? email : null;
}

export const googleChatUrl="https://chat.google.com/";
export function connectionContacts(group:ConnectionView):string[] {
  if(!group.active||group.simulation)return [];
  return [...new Set(group.emails.map(connectionEmail).filter((email):email is string=>!!email))];
}

/** Accept actual Google Chat space links only, not arbitrary destinations or webhooks. */
export function chatSpaceUrl(value:unknown):string|null {
 if(typeof value!=="string"||value.length>600)return null;
 try{
  const url=new URL(value.trim());
  if(url.protocol!=="https:"||url.username||url.password||url.port)return null;
  const id=url.hostname==="chat.google.com"?url.pathname.match(/^\/(?:room|(?:u\/\d+\/)?space)\/([A-Za-z0-9_-]{5,100})\/?$/)?.[1]:
   url.hostname==="mail.google.com"&&/^\/(?:mail|chat)(?:\/u\/\d+)?\/?$/.test(url.pathname)?url.hash.match(/^#chat\/space\/([A-Za-z0-9_-]{5,100})(?:\?.*)?$/)?.[1]:null;
  return id? "https://chat.google.com/room/"+id:null;
 }catch{return null}
}
