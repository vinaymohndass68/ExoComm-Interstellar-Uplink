import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  glow?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  glow = false,
  className = '', 
  ...props 
}) => {
  
  const baseStyle = "font-mono uppercase tracking-widest text-sm py-3 px-6 transition-all duration-300 relative overflow-hidden group border";
  
  const variants = {
    primary: "border-cyan-500 text-cyan-500 hover:bg-cyan-500/20",
    secondary: "border-slate-500 text-slate-400 hover:bg-slate-500/20",
    danger: "border-red-500 text-red-500 hover:bg-red-500/20",
    ghost: "border-transparent text-cyan-300 hover:text-cyan-100"
  };

  const glowStyle = glow ? "shadow-[0_0_15px_rgba(6,182,212,0.5)] hover:shadow-[0_0_25px_rgba(6,182,212,0.8)]" : "";

  return (
    <button 
      className={`${baseStyle} ${variants[variant]} ${glowStyle} ${className}`} 
      {...props}
    >
      <span className="relative z-10">{children}</span>
      {/* Scanline hover effect background */}
      <div className="absolute inset-0 bg-current opacity-0 group-hover:opacity-10 transition-opacity duration-100 pointer-events-none" />
    </button>
  );
};

export default Button;