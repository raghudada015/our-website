export type SocialPlatformKind =
  | "youtube"
  | "instagram"
  | "facebook"
  | "google"
  | "whatsapp";

export function SocialBrandIcon({
  platform,
  className = "h-4 w-4 shrink-0",
}: {
  platform: SocialPlatformKind;
  className?: string;
}) {
  if (platform === "youtube") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <path
          d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58Z"
          fill="#FF0000"
        />
        <polygon points="9.75,15.02 15.5,12 9.75,8.98" fill="#FFFFFF" />
      </svg>
    );
  }

  if (platform === "instagram") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <defs>
          <linearGradient id="igBrandGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FD5949" />
            <stop offset="50%" stopColor="#D6249F" />
            <stop offset="100%" stopColor="#285AEB" />
          </linearGradient>
        </defs>
        <rect width="24" height="24" rx="6" fill="url(#igBrandGrad)" />
        <rect
          x="5.2"
          y="5.2"
          width="13.6"
          height="13.6"
          rx="4"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.8"
        />
        <circle
          cx="12"
          cy="12"
          r="3.2"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.8"
        />
        <circle cx="16.2" cy="7.8" r="1" fill="#FFFFFF" />
      </svg>
    );
  }

  if (platform === "facebook") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <circle cx="12" cy="12" r="11" fill="#1877F2" />
        <path
          d="M15.6 12.8l.4-2.6h-2.5V8.5c0-.7.35-1.4 1.5-1.4h1.15V4.9s-1.05-.18-2.05-.18c-2.1 0-3.46 1.27-3.46 3.57v1.91H8.35v2.6h2.29v6.3h2.86v-6.3h2.1Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (platform === "whatsapp") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
        <circle cx="12" cy="12" r="11" fill="#25D366" />
        <path
          d="M16.9 14.3c-.26-.13-1.56-.77-1.8-.86-.24-.09-.42-.13-.6.13-.17.26-.68.86-.83 1.03-.15.17-.31.2-.57.07-.26-.13-1.1-.41-2.1-1.3-.78-.7-1.3-1.55-1.45-1.81-.15-.26-.02-.4.11-.53.12-.12.26-.31.4-.46.13-.15.17-.26.26-.44.09-.17.04-.33-.02-.46-.07-.13-.6-1.45-.82-1.98-.22-.52-.44-.45-.6-.46h-.51c-.17 0-.46.07-.7.33-.24.26-.92.9-.92 2.2 0 1.3.95 2.55 1.08 2.73.13.17 1.86 2.84 4.5 3.98.63.27 1.12.43 1.5.56.63.2 1.21.17 1.66.1.51-.08 1.56-.64 1.78-1.25.22-.62.22-1.15.15-1.26-.06-.11-.24-.17-.5-.3Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // google
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path
        d="M21.8 12.23c0-.7-.06-1.4-.19-2.07H12v3.92h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.49Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.76 0 5.07-.91 6.76-2.48l-3.3-2.56c-.91.61-2.08.97-3.46.97-2.66 0-4.91-1.8-5.71-4.21H2.88v2.64A10.22 10.22 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.29 13.72a6.1 6.1 0 0 1 0-3.44V7.64H2.88a10.22 10.22 0 0 0 0 8.72l3.41-2.64Z"
        fill="#FBBC05"
      />
      <path
        d="M12 6.07c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.06 3.02 14.75 2 12 2a10.22 10.22 0 0 0-9.12 5.64l3.41 2.64C7.09 7.87 9.34 6.07 12 6.07Z"
        fill="#EA4335"
      />
    </svg>
  );
}
