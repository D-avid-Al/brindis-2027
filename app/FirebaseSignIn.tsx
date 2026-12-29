"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { GoogleAuthProvider, getRedirectResult, isSignInWithEmailLink, sendSignInLinkToEmail, signInWithEmailLink, signInWithPopup, signInWithRedirect } from "firebase/auth";
import { firebaseAuth } from "../lib/firebase-browser";
import type { FirebaseOptions } from "../lib/firebase-settings";
import { preferGoogleRedirect } from "../lib/google-login";

const emailKey = "brindis:email-link";
function savedEmail() { try { return sessionStorage.getItem(emailKey) ?? ""; } catch { return ""; } }
function clearEmail() { try { sessionStorage.removeItem(emailKey); } catch {} }

export function FirebaseSignIn({ options, onSignedIn, customMail=false }: { customMail?:boolean; options: FirebaseOptions; onSignedIn: () => void }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState(false);
  const callback = useRef(onSignedIn);
  useEffect(() => { callback.current = onSignedIn; }, [onSignedIn]);

  async function finish(address: string) {
    await signInWithEmailLink(firebaseAuth(options), address, location.href);
    clearEmail();
    const url = new URL(location.href);
    url.search = "";
    url.hash = "#deseos";
    history.replaceState(null, "", url);
    callback.current();
  }

  const complete = useRef(finish);
  useEffect(() => { complete.current = finish; });
  const tried = useRef(false);
  useEffect(() => {
    if (tried.current) return;
    tried.current = true;
    void getRedirectResult(firebaseAuth(options)).then(result => { if (result?.user) callback.current(); }).catch(() => setStatus("No pudimos completar la redirección de Google. Volvé a intentar."));
    if (!isSignInWithEmailLink(firebaseAuth(options), location.href)) return;
    const address = savedEmail();
    queueMicrotask(() => {
      setLink(true);
      if (!address) return;
      setEmail(address);
      setBusy(true);
      void complete.current(address).catch(() => {
        setStatus("No pudimos abrir el enlace. Confirmá el correo o pedí uno nuevo desde la portada.");
      }).finally(() => setBusy(false));
    });
  }, [options]);

  async function emailAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !email.trim()) return;
    setBusy(true);
    setStatus("");
    try {
      const address = email.trim();
      if (link) await finish(address);
      else {
        const url = new URL("/", location.origin);
        url.searchParams.set("brindis-login", "1");
        if(customMail && ["https://brindis-2027-five.vercel.app","https://telus2027.vercel.app"].includes(location.origin)) {
          const response=await fetch("/api/login-link",{method:"POST",headers:{"content-type":"application/json","x-brindis":"1"},body:JSON.stringify({email:address})});
          if(!response.ok)throw new Error("Mail unavailable");
        } else await sendSignInLinkToEmail(firebaseAuth(options), address, { url: url.href, handleCodeInApp: true });
        try { sessionStorage.setItem(emailKey, address); } catch {}
        setStatus("Si el correo puede recibir el enlace, te va a llegar en unos minutos. Revisá también spam.");
      }
    } catch {
      setStatus(link ? "No pudimos abrir el enlace. Revisá el correo o volvé a pedir otro." : "No pudimos enviar el enlace. Probá de nuevo en un rato.");
    } finally { setBusy(false); }
  }

  async function google() {
    if (busy) return;
    setBusy(true);
    setStatus("");
    try {
      const auth = firebaseAuth(options);
      const provider = new GoogleAuthProvider();
      if (typeof window.open !== "function"||preferGoogleRedirect(navigator.userAgent,navigator.maxTouchPoints)) { await signInWithRedirect(auth, provider); return; }
      await signInWithPopup(auth, provider);
      callback.current();
    } catch (error) {
      const code = typeof error === "object" && error && "code" in error && typeof error.code === "string" && /^auth\/[a-z-]+$/.test(error.code) ? error.code : "auth/unknown";
      if (code === "auth/popup-blocked"||code === "auth/operation-not-supported-in-this-environment") {
        try { await signInWithRedirect(firebaseAuth(options), new GoogleAuthProvider()); return; } catch {}
      }
      setStatus(preferGoogleRedirect(navigator.userAgent,navigator.maxTouchPoints)?"No pudimos conectar con Google. Si abriste Brindis desde otra app, abrí el enlace en Chrome o Safari y volvé a intentar.":"No se pudo completar el acceso con Google (" + code + "). Volvé a intentar.");
    } finally { setBusy(false); }
  }

  return <div className="st-firebase">
    {!link && <button type="button" className="st-btn" disabled={busy} onClick={() => void google()}>Continuar con Google</button>}
    <form onSubmit={emailAction}>
      <label htmlFor="brindis-auth-email">{link ? "Confirmá el correo al que te mandamos el enlace" : "O entrá con tu correo"}</label>
      <input id="brindis-auth-email" type="email" value={email} autoComplete="email" required maxLength={254} disabled={busy}
        onChange={(event) => setEmail(event.target.value)} />
      <button className="st-btn" disabled={busy || !email.trim()}>{link ? "Confirmar e ingresar" : "Enviarme un enlace"}</button>
    </form>
    <p role="status" aria-live="polite">{status}</p>
    {link && <button type="button" className="st-link" onClick={() => { history.replaceState(null, "", "/#deseos"); clearEmail(); setLink(false); setStatus(""); }}>Volver y pedir un enlace nuevo</button>}
  </div>;
}
