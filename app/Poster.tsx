// Use the first frame of the landscape video before playback starts.
export function Poster({ cover }: { cover: boolean }) {
  return (
    <picture className="st-poster">
      <source media="(max-aspect-ratio: 3/4)" srcSet="/portada/buenos-aires-movil.webp" />
      {cover && (
        <source media="(aspect-ratio > 3/4)" srcSet="/portada/brindis-video-inicio.webp" />
      )}
      <img
        src="/portada/buenos-aires.webp"
        width="3840"
        height="2160"
        alt=""
        fetchPriority="high"
      />
    </picture>
  );
}
