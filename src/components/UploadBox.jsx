import { useRef } from "react";

export default function UploadBox({ onUpload }) {
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const imageFiles = files.filter((f) => f.type.startsWith("image/"));
    if (imageFiles.length > 0) {
      onUpload(imageFiles);
    }
    e.target.value = "";
  };

  return (
    <div className="upload-box">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleChange}
        hidden
      />
      <button
        type="button"
        className="upload-btn"
        onClick={() => inputRef.current?.click()}
      >
        📸 Add Photos
      </button>
      <p className="upload-hint">
        Select multiple photos at once or take one on the spot.
      </p>
    </div>
  );
}