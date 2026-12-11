import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'outline' | 'custom';
  color?: string; // used for custom variant ONLY
  className?: string;
  size?: string;
  key?: any;
}

export function Badge({ children, variant = 'primary', color, className = '', ...props }: BadgeProps) {
  const baseClasses = "inline-flex items-center justify-center px-2 py-0.5 text-[10px] font-oswald uppercase tracking-widest rounded-sm";
  
  if (variant === 'custom' && color) {
    return (
      <span 
        className={`${baseClasses} ${className}`}
        style={{
          backgroundColor: `${color}15`,
          color: color,
          border: `1px solid ${color}40`,
        }}
        {...props}
      >
        {children}
      </span>
    );
  }

  const variantClasses = {
    primary: "bg-[#EC222C]/20 text-[#ff5a63] border border-[#EC222C]/50 rounded-full",
    secondary: "bg-[#0c070b] text-[#e0d6df] border border-[#C81143]/40 rounded-full",
    success: "bg-green-500/10 text-green-400 border border-green-500/30 rounded-full",
    danger: "bg-red-500/15 text-red-400 border border-red-500/40 rounded-full",
    warning: "bg-[#F69315]/15 text-[#F69315] border border-[#F69315]/40 rounded-full",
    info: "bg-[#9E1644]/25 text-[#ff6b93] border border-[#C81143]/50 rounded-full",
    outline: "bg-transparent text-[#e0d6df] border border-[#C81143]/50 rounded-full",
    custom: "" // Handled above
  };

  return (
    <span className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
}
