import "./global.css"
import localFont from "next/font/local"
import type { Metadata } from "next"
const sans=localFont({src:"../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",weight:"200 800",variable:"--sans"})
const serif=localFont({src:"../node_modules/@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-wght-italic.woff2",weight:"400 900",style:"italic",variable:"--serif"})
export const metadata:Metadata={title:"Forma — Dental & Aesthetics",description:"Explore a fictional dental studio and preview a consultation.",robots:{index:false,follow:false}}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en" className={sans.variable+" "+serif.variable}><body>{children}</body></html>
}
