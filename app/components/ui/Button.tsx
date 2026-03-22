import React from 'react';
import Link from 'next/link';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  href?: string;
}

export default function Button({ children, variant = 'primary', className = '', href, ...props }: ButtonProps) {
  const baseStyles = "block w-full py-3 font-medium rounded-full text-center transition-colors duration-200 cursor-pointer flex items-center justify-center";
  const variants = {
    primary: "bg-[#FFC72C] hover:bg-[#E5B020] text-black border-none",
    secondary: "bg-gray-100 hover:bg-gray-200 text-black border-none",
    outline: "bg-transparent border border-gray-300 text-black hover:bg-gray-50",
  };

  const disabledStyles = "disabled:opacity-50 disabled:cursor-not-allowed";
  const styles = `${baseStyles} ${variants[variant]} ${disabledStyles} ${className}`;

  if (href) {
    return (
      <Link href={href} className={styles}>
        {children}
      </Link>
    );
  }

  return (
    <button className={styles} {...props}>
      {children}
    </button>
  );
}
