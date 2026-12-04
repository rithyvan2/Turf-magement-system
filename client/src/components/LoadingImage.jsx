import { useEffect, useRef, useState } from "react";
import { Skeleton } from "./skeletons/Skeleton";

const IMAGE_LOAD_TIMEOUT_MS = 15000;

function LoadingImage({
  src,
  alt = "",
  className = "",
  wrapperClassName = "",
  containerStyle,
  style,
  loading,
  onLoad,
  onError,
  fallback = "Image unavailable",
}) {
  const [status, setStatus] = useState(src ? "loading" : "failed");
  const imageRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    setStatus(src ? "loading" : "failed");

    if (!src) {
      return undefined;
    }

    const image = imageRef.current;

    if (image?.complete) {
      setStatus(image.naturalWidth > 0 ? "loaded" : "failed");
      return undefined;
    }

    if (loading === "lazy") {
      return undefined;
    }

    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null;
      setStatus("failed");
    }, IMAGE_LOAD_TIMEOUT_MS);

    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [src, loading]);

  const clearLoadTimeout = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const handleLoad = (event) => {
    clearLoadTimeout();
    setStatus("loaded");
    onLoad?.(event);
  };

  const handleError = (event) => {
    clearLoadTimeout();
    setStatus("failed");
    onError?.(event);
  };

  const loaded = status === "loaded";
  const failed = status === "failed";

  return (
    <span
      className={`loading-image-wrapper${wrapperClassName ? ` ${wrapperClassName}` : ""}`}
      style={containerStyle}
      role={!loaded && !failed ? "status" : undefined}
      aria-busy={!loaded && !failed ? "true" : undefined}
    >
      {!loaded && !failed && <Skeleton className="loading-image-placeholder" />}
      {!loaded && !failed && <span className="skeleton-visually-hidden">Loading</span>}
      {failed ? (
        <span className="loading-image-error" role="img" aria-label={alt || fallback}>
          {fallback}
        </span>
      ) : (
        <img
          src={src}
          alt={alt}
          className={`loading-image-element${loaded ? " is-loaded" : ""}${className ? ` ${className}` : ""}`}
          style={style}
          loading={loading}
          ref={imageRef}
          onLoad={handleLoad}
          onError={handleError}
        />
      )}
    </span>
  );
}

export default LoadingImage;
