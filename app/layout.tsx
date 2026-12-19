import type { Metadata } from "next";
import "./globals.css";
import "./noche.css";
export const metadata: Metadata = {title:"Brindis · Deseos 2027",description:"Guardá un deseo para 2027 y encontrá con quién dar el primer paso en TELUS Digital.",icons:{icon:"/favicon.svg"}};
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="es-AR"><body>{children}</body></html>}
