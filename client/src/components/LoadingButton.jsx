import "./LoadingButton.css";

function LoadingButton({
  children,
  disabled = false,
  loading = false,
  loadingText = "Loading...",
  ...props
}) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading}
    >
      {loading && <span className="loading-button-spinner" aria-hidden="true" />}
      {loading ? loadingText : children}
    </button>
  );
}

export default LoadingButton;
