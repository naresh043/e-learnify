export const BASE_URL =
  import.meta.env.VITE_API_URL || "https://elearning-backend-qabt.onrender.com";

export const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  "516062484148-ij9557lvrrgu2b20srjehpf30ivic06v.apps.googleusercontent.com";

export const RAZORPAY_KEY_ID =
  import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_RvsMPlknvil3gO";

export const DEFAULT_AVATAR =
  "https://t3.ftcdn.net/jpg/07/24/59/76/240_F_724597608_pmo5BsVumFcFyHJKlASG2Y2KpkkfiYUU.jpg";

export const FALLBACK_COURSE_IMAGE =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="#312e81"/>
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#g)"/>
      <circle cx="520" cy="70" r="120" fill="#14b8a6" opacity="0.18"/>
      <circle cx="120" cy="300" r="140" fill="#6366f1" opacity="0.2"/>
      <text x="50%" y="52%" text-anchor="middle" fill="#e2e8f0" font-family="Inter,sans-serif" font-size="22" font-weight="600">E-Tech Learning</text>
    </svg>`
  );
