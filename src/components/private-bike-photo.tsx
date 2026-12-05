import { useEffect, useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { getBikePhoto } from '@/lib/bike-photos.functions';
import { supabase } from '@/integrations/supabase/client';

export function PrivateBikePhoto({ path, token, alt, className, loading = 'lazy' }: {
  path: string; token?: string | undefined; alt: string; className?: string; loading?: 'lazy' | 'eager';
}) {
  const fetchPhoto = useServerFn(getBikePhoto);
  const [url, setUrl] = useState<string | null>(null);
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    let live = true;
    let objectUrl: string | null = null;
    setUrl(null);
    const clear = () => { live = false; setUrl(null); if (objectUrl) URL.revokeObjectURL(objectUrl); };
    const { data: listener } = supabase.auth.onAuthStateChange(event => { if (event === 'SIGNED_OUT') clear(); });
    const load = async () => {
      try {
        const photo = await fetchPhoto({ data: { path, ...(token ? { token } : {}) } });
        if (!live) return;
        const bytes = Uint8Array.from(atob(photo.base64), char => char.charCodeAt(0));
        objectUrl = URL.createObjectURL(new Blob([bytes], { type: photo.type }));
        setUrl(objectUrl);
      } catch { if (live) setUrl(null); }
    };
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); void load(); }
    });
    if (loading === 'eager') void load();
    else if (image.current) observer.observe(image.current);
    return () => { live = false; observer.disconnect(); listener.subscription.unsubscribe(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [path, token, fetchPhoto, loading]);
  return <img ref={image} src={url ?? undefined} alt={alt} className={className} loading={loading} aria-busy={!url} />;
}