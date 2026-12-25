import logoEduA from '@/components/logo-edua.png';

interface EduALogoProps {
  logoUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  brandName?: string;
  primaryColor?: string;
  accentColor?: string;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-9',
  md: 'h-11',
  lg: 'h-16',
  xl: 'h-24',
};

export function EduALogo({
  logoUrl,
  size = 'md',
  brandName = 'EduA Indonesia',
  className = '',
}: EduALogoProps) {
  const src = logoUrl && logoUrl.trim().length > 0 ? logoUrl : logoEduA;

  return (
    <img
      src={src}
      alt={brandName}
      className={`${SIZE_CLASSES[size]} w-auto object-contain select-none ${className}`}
    />
  );
}

export default EduALogo;
