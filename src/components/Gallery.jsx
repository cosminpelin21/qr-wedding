export default function Gallery({ photos, onSelect }) {
  if (photos.length === 0) {
    return (
      <p className="empty-state">
        No photos yet. Be the first to share a memory!
      </p>
    );
  }

  return (
    <div className="gallery">
      {photos.map((photo, index) => (
        <div
          key={photo.id}
          className="gallery-item"
          onClick={() => onSelect(index)}
        >
          <img src={photo.url} alt={photo.name} loading="lazy" />
        </div>
      ))}
    </div>
  );
}