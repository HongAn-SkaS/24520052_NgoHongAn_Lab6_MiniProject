import { useEffect, useEffectEvent } from 'react';
import Pusher from 'pusher-js';

export function useChannel(channel: string, event: string, onData: (data: unknown) => void) {
  const handle = useEffectEvent(onData);
  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY;
    if (!key) return;
    const pusher = new Pusher(key, { cluster: import.meta.env.VITE_PUSHER_CLUSTER });
    pusher.subscribe(channel).bind(event, (data: unknown) => handle(data));
    return () => {
      pusher.unsubscribe(channel);
      pusher.disconnect();
    };
  }, [channel, event]);
}