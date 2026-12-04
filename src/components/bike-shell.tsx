import { Link, useRouterState } from '@tanstack/react-router';
import { Bike, Columns3, Store, History, Wallet, Users, FileUp, ArrowUpRight, LogOut, Menu, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/hooks/use-workspace';
import { cn } from '@/lib/utils';
const navigation = [{to:'/',label:'Overview',short:'Overview',icon:Bike},{to:'/pipeline',label:'Workshop pipeline',short:'Workshop',icon:Columns3},{to:'/available',label:'Available bikes',short:'Available',icon:Store},{to:'/history',label:'Sold history',short:'History',icon:History},{to:'/my-portal',label:'My commissions',short:'My earnings',icon:Wallet},{to:'/team',label:'Team & access',short:'Team',icon:Users},{to:'/import',label:'Import records',short:'Import',icon:FileUp}] as const;
function Brand(){return <Link to="/" className="brand"><Bike/>CYCLEWORKS<span className="brand-dot" aria-hidden/></Link>}
export function BikeShell({children}: {children:ReactNode}) {
 const path=useRouterState({select:s=>s.location.pathname});
 const {user}=useSession();
 const [open,setOpen]=useState(false);
 return <div className="bike-app min-h-screen bg-background">
  <header className="mobile-head lg:hidden"><Brand/><Button size="icon" variant="ghost" aria-label={open?'Close account menu':'Open account menu'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</Button></header>
  <header className={cn('app-sidebar',open&&'is-open')}><Brand/><p className="sidebar-caption">BICYCLE OPERATIONS / DUBAI</p><div className="shell-account"><span className="shell-email">{user?.email??'Your dealership'}</span>{user?<Button size="sm" variant="ghost" onClick={()=>supabase.auth.signOut()}><LogOut/>Sign out</Button>:<Button asChild size="sm" variant="outline"><Link to="/auth">Sign in<ArrowUpRight/></Link></Button>}</div></header>
  <nav className="dock" aria-label="Main menu">{navigation.map(n=><Link key={n.to} to={n.to} aria-label={n.label} aria-current={path===n.to?'page':undefined} title={n.label} onClick={()=>setOpen(false)} className={cn('dock-item',path===n.to&&'dock-active')}><n.icon className="shrink-0"/><span className="dock-label">{n.short}</span></Link>)}</nav>
  <div className="app-main"><div className="topbar"><span>PRE-OWNED. PREMIUM. READY FOR THE NEXT RIDE.</span><span className="shrink-0">UAE · AED</span></div>{children}<footer className="app-footer"><span>CycleWorks · Bicycle operations</span><span>Acoustic bikes only · Dubai</span></footer></div>
 </div>
}
export function PageHeading({eyebrow,title,subtitle,action}:{eyebrow:string;title:string;subtitle?:string;action?:ReactNode}){return <div className="page-heading mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">{eyebrow}</p><h1 className="mt-2 text-3xl font-semibold">{title}</h1>{subtitle&&<p className="mt-3 text-sm text-muted-foreground">{subtitle}</p>}</div>{action}</div>}
