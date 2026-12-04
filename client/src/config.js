
const hostname =
  typeof window !== "undefined"
    ? window.location.hostname
    : "localhost";

const protocol =
  typeof window !== "undefined"
    ? window.location.protocol
    : "http:";

const isLocalDevelopmentHost = (value) => {
  if (
    value === "localhost" ||
    value === "127.0.0.1" ||
    value === "::1"
  ) {
    return true;
  }

  const octets = value.split(".").map(Number);

  const isIPv4 =
    octets.length === 4 &&
    octets.every(
      (octet) =>
        Number.isInteger(octet) &&
        octet >= 0 &&
        octet <= 255
    );

  return (
    isIPv4 &&
    (
      octets[0] === 10 ||
      (octets[0] === 172 &&
        octets[1] >= 16 &&
        octets[1] <= 31) ||
      (octets[0] === 192 &&
        octets[1] === 168)
    )
  );
};

const browserDevelopmentApiUrl =
  process.env.NODE_ENV === "development" &&
  typeof window !== "undefined" &&
  isLocalDevelopmentHost(hostname)
    ? `${protocol}//${hostname}:5000/api`
    : null;

const defaultApiUrl =
  process.env.NODE_ENV === "production"
    ? "https://turfkart-backend-8d3y.onrender.com/api"
    : `${protocol}//${hostname}:5000/api`;

export const API_BASE_URL =
  browserDevelopmentApiUrl ||
  process.env.REACT_APP_API_URL ||
  defaultApiUrl;

export const SERVER_BASE_URL = new URL(
  API_BASE_URL
).origin;

export const getAssetUrl = (assetPath) => {
  if (!assetPath) return "";

  const normalizedPath = String(assetPath)
    .trim()
    .replace(/\\/g, "/");

  if (/^https?:\/\//i.test(normalizedPath)) {
    const assetUrl = new URL(normalizedPath);

    if (
      assetUrl.hostname === "localhost" ||
      assetUrl.hostname === "127.0.0.1"
    ) {
      return `${SERVER_BASE_URL}${assetUrl.pathname}${assetUrl.search}${assetUrl.hash}`;
    }

    return normalizedPath;
  }

  if (normalizedPath.startsWith("/")) {
    return `${SERVER_BASE_URL}${normalizedPath}`;
  }

  const filename = normalizedPath.replace(
    /^(uploads\/)+/i,
    ""
  );

  return `${SERVER_BASE_URL}/uploads/${filename}`;
};
