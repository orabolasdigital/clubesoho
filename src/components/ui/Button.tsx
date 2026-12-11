import React from 'react';
import { Link } from 'react-router-dom';

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  href?: string;
  children?: React.ReactNode;
};

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md',
  className = '', 
  icon,
  iconPosition = 'left',
  fullWidth,
  href,
  ...props 
}: ButtonProps) {
  
  const baseClasses = "inline-flex items-center justify-center tracking-wider uppercase transition-all duration-200 font-oswald font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-center select-none touch-manipulation active:scale-[0.98]";
  
  const variantClasses = {
    primary: "btn-rg text-white",
    secondary: "neon-btn-outline text-[#e0d6df]",
    success: "border border-rg-success bg-rg-black text-rg-success hover:bg-rg-success hover:text-white rounded-[10px] no-neon",
    danger: "border border-[#EC222C] bg-rg-black text-[#EC222C] hover:bg-[#EC222C] hover:text-white rounded-[10px] no-neon",
    outline: "neon-btn-outline text-white",
    ghost: "border border-transparent bg-transparent text-[#EC222C] hover:bg-[#14070e] hover:text-white rounded-[10px] no-neon",
  };

  const sizeClasses = {
    sm: "min-h-[40px] px-4 py-2 text-xs rounded-[10px]",
    md: "min-h-[46px] px-6 py-2.5 text-sm rounded-[10px]",
    lg: "min-h-[52px] px-7 py-3.5 text-base font-bold rounded-[10px]",
  };

  const widthClass = fullWidth ? "w-full" : "";

  const finalClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`.trim();

  const content = (
    <>
      {icon && iconPosition === 'left' && <span className={children ? "mr-2" : ""}>{icon}</span>}
      {children}
      {icon && iconPosition === 'right' && <span className={children ? "ml-2" : ""}>{icon}</span>}
    </>
  );

  if (href) {
    if (href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel')) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={finalClasses}>
          {content}
        </a>
      );
    }
    return (
      <Link to={href} className={finalClasses}>
        {content}
      </Link>
    );
  }

  return (
    <button className={finalClasses} {...props}>
      {content}
    </button>
  );
}
