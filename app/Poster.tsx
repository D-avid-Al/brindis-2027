// The same picture stays mounted throughout the transition into the guide.
export function Poster() {
  return (
    <picture className="st-poster">
      <source media="(max-aspect-ratio: 3/4)" srcSet="/portada/buenos-aires-movil.webp" />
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
