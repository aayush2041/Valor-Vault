import React, { useState } from 'react';
import {
  ValorantLogo,
  BgmiLogo,
  PubgLogo,
  FreeFireLogo,
  YoutubeLogo,
  Cs2Logo,
  Dota2Logo,
  GtaVLogo,
  FortniteLogo,
  ApexLogo,
  CodLogo
} from './GameLogos';
import { ImageOff, Shield } from 'lucide-react';

export default function ProductImage({
  src,
  alt = 'Product Image',
  game = '',
  className = '',
  imgClassName = '',
  aspectRatio = 'aspect-[16/10]',
  fit = 'contain', // 'contain' for account/inventory screenshots, 'cover' for promos
  badge = null,
  showAmbientGlow = false
}) {
  const [hasError, setHasError] = useState(!src || src.trim() === '');
  const [loaded, setLoaded] = useState(false);

  // Normalize game name to match official vector logo
  const normalizedGame = (game || '').toLowerCase();

  const renderGameLogo = () => {
    if (normalizedGame.includes('val')) {
      return <ValorantLogo className="w-9 h-9" color="#FF4655" />;
    }
    if (normalizedGame.includes('bgmi')) {
      return <BgmiLogo className="w-10 h-10" />;
    }
    if (normalizedGame.includes('pubg')) {
      return <PubgLogo className="w-10 h-10" />;
    }
    if (normalizedGame.includes('free') || normalizedGame.includes('ff')) {
      return <FreeFireLogo className="w-10 h-10" />;
    }
    if (normalizedGame.includes('you') || normalizedGame.includes('yt')) {
      return <YoutubeLogo className="w-10 h-10" />;
    }
    if (normalizedGame.includes('cs') || normalizedGame.includes('counter')) {
      return <Cs2Logo className="w-9 h-9" />;
    }
    if (normalizedGame.includes('cod') || normalizedGame.includes('duty')) {
      return <CodLogo className="w-9 h-9" />;
    }
    if (normalizedGame.includes('gta')) {
      return <GtaVLogo className="w-9 h-9" />;
    }
    if (normalizedGame.includes('fortnite')) {
      return <FortniteLogo className="w-9 h-9" />;
    }
    if (normalizedGame.includes('apex')) {
      return <ApexLogo className="w-9 h-9" />;
    }
    return <Shield className="w-8 h-8 text-[#7C4DFF]" />;
  };

  if (hasError || !src) {
    return (
      <div
        className={`relative w-full ${aspectRatio} bg-[#0E121A] border border-[#1E2536] rounded-xl flex flex-col items-center justify-center p-4 text-center select-none overflow-hidden ${className}`}
      >
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 bg-[radial-gradient(#1E2536_1px,transparent_1px)] [background-size:12px_12px] opacity-40 pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-2 transition-transform duration-200 hover:scale-105">
            {renderGameLogo()}
          </div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-300">
            {game || 'VALORVAULT'}
          </span>
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5 flex items-center gap-1">
            <ImageOff className="w-2.5 h-2.5" />
            <span>Image unavailable</span>
          </span>
        </div>

        {badge && (
          <div className="absolute top-2 left-2 z-10">
            {badge}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${aspectRatio} bg-[#0A0D14] overflow-hidden flex items-center justify-center ${className}`}
    >
      {/* Skeleton Shimmer while image loads */}
      {!loaded && (
        <div className="absolute inset-0 bg-[#121622] animate-pulse flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-[#7C4DFF]/30 border-t-[#7C4DFF] rounded-full animate-spin" />
        </div>
      )}

      {/* Ambient background blur for contain fit */}
      {fit === 'contain' && showAmbientGlow && (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover blur-xl opacity-20 scale-110 pointer-events-none"
        />
      )}

      {/* Actual Product Image */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setHasError(true)}
        className={`relative z-1 ${
          fit === 'contain'
            ? 'max-w-full max-h-full w-auto h-auto object-contain p-1'
            : 'w-full h-full object-cover'
        } transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
      />

      {badge && (
        <div className="absolute top-2.5 left-2.5 z-10">
          {badge}
        </div>
      )}
    </div>
  );
}
