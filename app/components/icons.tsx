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
