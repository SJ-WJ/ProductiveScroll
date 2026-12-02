import type { ReactNode } from "react";

type IconProps = { size?: number };

function Svg({ size = 18, children }: IconProps & { children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const FeedIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </Svg>
);

export const BoardsIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </Svg>
);

export const TagsIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 12V4h8l10 10-8 8z" />
    <circle cx="7.5" cy="8.5" r="1.25" />
  </Svg>
);

export const SearchIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Svg>
);

export const PlusIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);

export const LogOutIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10" />
  </Svg>
);

export const CloseIcon = () => 
  <Svg>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>;

export const LinkIcon = () => 
  <Svg>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </Svg>;

export const AlertIcon = () => 
  <Svg>
    <circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5v.01" />
  </Svg>;

export const ChevronDownIcon = () => 
  <Svg>
    <path d="m6 9 6 6 6-6" />
  </Svg>;

export const EmptyIcon = () => 
  <Svg size={36}>
    <rect x="3" y="3" width="8" height="10" rx="2" />
    <rect x="14" y="3" width="7" height="6" rx="2" />
    <rect x="3" y="16" width="8" height="5" rx="2" strokeDasharray="2 2" />
    <rect x="14" y="12" width="7" height="9" rx="2" strokeDasharray="2 2" />
  </Svg>;

export const TrashIcon = () => 
  <Svg>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </Svg>;

export const CheckIcon = () => 
  <Svg>
    <path d="m5 12 5 5 9-10" />
  </Svg>;

export const BoardsEmptyIcon = () =>
  <Svg size={36}>
    <rect x="3" y="7" width="7" height="8" rx="1.5" />
    <rect x="14" y="9" width="7" height="6" rx="1.5" />
    <path d="M10 10c1.5-1.5 2.5-1.5 4 0" />
  </Svg>;

export const ImageIcon = () => 
  <Svg size={28}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="1.5" />
    <path d="m21 16-5-5-9 9" />
  </Svg>;

export const MoreIcon = () => 
  <Svg>
    <circle cx="5" cy="12" r="1" />
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
  </Svg>;

export const NoResultsIcon = () => 
  <Svg size={36}>
    <circle cx="11" cy="11" r="6" />
    <path d="m20 20-4.5-4.5M8.5 11h5" />
  </Svg>;