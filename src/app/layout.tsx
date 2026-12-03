import type {Metadata} from 'next';
import {Inter,Noto_Sans_Devanagari} from 'next/font/google';
import './globals.css';
import './design-system.css';
import './workspace-design.css';
const inter=Inter({subsets:['latin'],variable:'--font-inter',display:'swap'});
const notoSansDevanagari=Noto_Sans_Devanagari({subsets:['devanagari'],variable:'--font-noto-sans-devanagari',display:'swap'});
export const metadata:Metadata={title:{default:'StenoFlow — Find your flow. Own your exam.',template:'%s | StenoFlow'},description:'A focused workspace for stenography, typing practice, skill-test preparation, and meaningful progress.',icons:{icon:'/favicon.svg'},openGraph:{title:'StenoFlow',description:'Practice with purpose. Progress with confidence.',type:'website'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" className={`${inter.variable} ${notoSansDevanagari.variable}`} suppressHydrationWarning><body>{children}</body></html>;}

