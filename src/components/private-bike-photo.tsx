import { useEffect, useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { getBikePhoto } from '@/lib/bike-photos.functions';
import { supabase } from '@/integrations/supabase/client';
import { Camera } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PrivateBikePhoto({ path, token, alt, className, loading = 'lazy' }: {
  path: string; token?: string | undefined; alt: string; className?: string; loading?: 'lazy' | 'eager';
}) {
  const fetchPhoto = useServerFn(getBikePhoto);
  const [url, setUrl] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const image = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let live = true;
    let objectUrl: string | null = null;
    setUrl(null);
    setUnavailable(false);
    const clear = () => { live = false; setUrl(null); if (objectUrl) URL.revokeObjectURL(objectUrl); };
    const { data: listener } = supabase.auth.onAuthStateChange(event => { if (event === 'SIGNED_OUT') clear(); });
    const load = async () => {
      try {
        const photo = await fetchPhoto({ data: { path, ...(token ? { token } : {}) } });
        if (!live) return;
        const bytes = Uint8Array.from(atob(photo.base64), char => char.charCodeAt(0));
        objectUrl = URL.createObjectURL(new Blob([bytes], { type: photo.type }));
        setUrl(objectUrl);
      } catch { if (live) { setUrl(null); setUnavailable(true); } }
    };
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); void load(); }
    });
    if (loading === 'eager') void load();
    else if (image.current) observer.observe(image.current);
    return () => { live = false; observer.disconnect(); listener.subscription.unsubscribe(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [path, token, fetchPhoto, loading]);
  return <span ref={image} className={cn('private-photo',className)} aria-busy={!url&&!unavailable}>
    {url ? <img src={url} alt={alt} className="private-photo-image" loading={loading}/> : <span className="private-photo-placeholder" role="img" aria-label={`${alt} · ${unavailable?'Photo unavailable':'Loading photo'}`}><Camera aria-hidden="true"/><span>{unavailable?'Photo unavailable':'Loading photo…'}</span></span>}
  </span>;
}