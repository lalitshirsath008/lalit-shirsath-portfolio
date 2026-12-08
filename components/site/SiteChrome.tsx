'use client';

import { useState } from 'react';
import CommandPalette from './CommandPalette';
import { CursorGlow, ScrollProgress, SmoothScroll, SpotlightTracker } from './Effects';
import JackChat from './JackChat';
import Navbar from './Navbar';

/** Everything that floats over the page: nav, quick menu, chat, scroll effects. */
export default function SiteChrome({ phrases }: { phrases: string[] }) {
  const [palette, setPalette] = useState(false);
  return (
    <>
      <SmoothScroll />
      <SpotlightTracker />
      <ScrollProgress />
      <CursorGlow />
      <Navbar phrases={phrases} onPalette={() => setPalette(true)} />
      <CommandPalette open={palette} setOpen={setPalette} />
      <JackChat />
    </>
  );
}
