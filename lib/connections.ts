export type ConnectionView = {
  topic: string;
  name: string;
  cohort: number;
  count: number;
  emails: string[];
  active: boolean;
  simulation?: boolean;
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
