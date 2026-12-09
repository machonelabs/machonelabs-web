import { site, type SocialName } from "@/lib/site";

function Icon({ name }: { name: SocialName }) {
  switch (name) {
    case "LinkedIn":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M4 9h3.5v11H4zM5.7 3.5a2 2 0 110 4 2 2 0 010-4zM9.5 9h3.3v1.6c.5-.9 1.7-1.9 3.5-1.9 3.7 0 4.2 2.3 4.2 5.4V20H17v-5.2c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V20H9.5z" />
        </svg>
      );
    case "Instagram":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
        </svg>
      );
    case "YouTube":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" />
          <path d="M10 9l5 3-5 3z" fill="#FFFFFF" />
        </svg>
      );
    case "X":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z" />
        </svg>
      );
    case "Email":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <path d="M4 7l8 6 8-6" />
        </svg>
      );
  }
}

export function Socials({ label }: { label: string }) {
  return (
    <ul className="socials">
      {site.socials.map((s) => {
        const mail = s.href.startsWith("mailto:");
        return (
        <li key={s.name}>
          <a
            className="glass social"
            href={s.href}
            {...(mail ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            aria-label={mail ? `Email ${s.href.slice(7)}` : `${label} ${s.name}`}
          >
            <Icon name={s.name} />
          </a>
        </li>
        );
      })}
    </ul>
  );
}
