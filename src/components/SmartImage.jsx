import React, { useState } from 'react';
import { createFallbackSvg } from '../utils/imageFallback';

export function SmartImage({
  src,
  alt,
  category = 'Art',
  className = '',
  style = {},
}) {
  const [failed, setFailed] = useState(false);

  const displaySrc = failed || !src ? createFallbackSvg(alt, category) : src;

  return (
    <img
      src={displaySrc}
      alt={alt}
      className={className}
      style={style}
      loading="lazy"
      onError={() => {
        if (!failed) setFailed(true);
      }}
    />
  );
}
