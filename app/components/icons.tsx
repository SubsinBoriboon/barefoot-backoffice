import React from 'react';
import Image from 'next/image';
import { withBasePath } from '@/utils/basePath';

interface IconProps {
  className?: string;
  size?: number;
}

// Dashboard Icon
export function ClockIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <Image
      src={withBasePath("/icons/dashboard.svg")}
      alt="Dashboard"
      width={size}
      height={size}
      className={className}
    />
  );
}

// Products Icon (Footprints)
export function FootprintsIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <Image
      src={withBasePath("/icons/footprint.svg")}
      alt="Products"
      width={size}
      height={size}
      className={className}
    />
  );
}

// Categories Icon
export function FoldersIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <Image
      src={withBasePath("/icons/folders.svg")}
      alt="Categories"
      width={size}
      height={size}
      className={className}
    />
  );
}

// Orders Icon
export function HouseIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <Image
      src={withBasePath("/icons/store.svg")}
      alt="Orders"
      width={size}
      height={size}
      className={className}
    />
  );
}

// Promotions Icon
export function TagIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <Image
      src={withBasePath("/icons/coupon.svg")}
      alt="Promotions"
      width={size}
      height={size}
      className={className}
    />
  );
}

// Customers Icon
export function PersonIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <Image
      src={withBasePath("/icons/user.svg")}
      alt="Customers"
      width={size}
      height={size}
      className={className}
    />
  );
}

// Homepage Icon
export function DocumentIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <Image
      src={withBasePath("/icons/document.svg")}
      alt="Homepage"
      width={size}
      height={size}
      className={className}
    />
  );
}

// Pop-ups Icon
export function PictureIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <Image
      src={withBasePath("/icons/gallery.svg")}
      alt="Pop-ups"
      width={size}
      height={size}
      className={className}
    />
  );
}

// Chatbot Icon
export function ChatIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <Image
      src={withBasePath("/icons/chat.svg")}
      alt="Chatbot"
      width={size}
      height={size}
      className={className}
    />
  );
}

// Search Icon
export function SearchIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <Image
      src={withBasePath("/icons/search.svg")}
      alt="Search"
      width={size}
      height={size}
      className={className}
    />
  );
}

// Calendar Icon
export function CalendarIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <Image
      src={withBasePath("/icons/calendar.svg")}
      alt="Calendar"
      width={size}
      height={size}
      className={className}
    />
  );
}

// External Link Icon
export function ExternalLinkIcon({ className = "w-4 h-4", size = 16 }: IconProps) {
  return (
    <Image
      src={withBasePath("/icons/link.svg")}
      alt="External Link"
      width={size}
      height={size}
      className={className}
    />
  );
}

// Eye Icon (View)
export function EyeIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

// Edit Icon
export function EditIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

// Trash Icon
export function TrashIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

// Download Icon
export function DownloadIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

// Chevron Down Icon
export function ChevronDownIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

// Plus Icon
export function PlusIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

// Info Icon
export function InfoIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

// Upload Icon
export function UploadIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

// Dollar Icon
export function DollarIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

// Globe Icon (for Status/Public)
export function GlobeIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

// Save/Check Icon
export function CheckIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

// Layout/Grid Icon (for Metadata)
export function LayoutIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <line x1="9" y1="21" x2="9" y2="9" />
    </svg>
  );
}

// --- Solid Team Icons (Matching Sidebar Style) ---

// Solid Plus Icon
export function SolidPlusIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
    </svg>
  );
}

// Solid Check Icon
export function SolidCheckIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
    </svg>
  );
}

// Solid Trash Icon
export function SolidTrashIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
    </svg>
  );
}

// Solid Upload Icon
export function SolidUploadIcon({ className = "w-5 h-5", size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z" />
    </svg>
  );
}
