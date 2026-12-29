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

export function connectionDraft(name:string) {
  const subject = "Deseos 2027: " + name;
  const body = "¡Hola! Nos encontramos en Deseos 2027 porque compartimos el interés por " + name + ".\r\n\r\n¿Les parece coordinar un primer encuentro de 20 minutos, por Meet o Teams? Propongan algún día y horario y respondamos a todos.\r\n\r\n¡Saludos!";
  return {subject,body};
}

export function connectionMailto(group: ConnectionView): string | null {
  if (!group.active || group.simulation || !group.emails.length) return null;
  const emails = [...new Set(group.emails.map(connectionEmail).filter((email): email is string => !!email))];
  if (!emails.length) return null;
  const recipients = emails.map(email => encodeURIComponent(email).replace("%40", "@")).join(",");
  const {subject,body}=connectionDraft(group.name);
  return "mailto:" + recipients + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}

/** Microsoft Teams official external chat deep link. Only consenting peers are included. */
export function connectionTeams(group: ConnectionView): string | null {
  if (!group.active || group.simulation) return null;
  const emails=[...new Set(group.emails.map(connectionEmail).filter((email):email is string=>!!email))];
  if(!emails.length)return null;
  const url=new URL("https://teams.microsoft.com/l/chat/0/0");
  url.searchParams.set("users",emails.join(","));
  url.searchParams.set("topicName","2027 · "+group.name);
  url.searchParams.set("message","¡Hola! Compartimos el mismo interés en Deseos 2027: "+group.name+". ¿Coordinamos un primer encuentro?");
  return url.href;
}
