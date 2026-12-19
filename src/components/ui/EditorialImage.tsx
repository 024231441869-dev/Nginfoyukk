import React from "react";

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function EditorialImage({
  src,
  alt,
  className = "h-full w-full object-cover",
  priority = false,
}: EditorialImageProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}
