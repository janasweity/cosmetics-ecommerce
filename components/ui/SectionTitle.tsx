// ============================================
// Section Title Component
// ============================================

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  centered?: boolean;
  className?: string;
}

export default function SectionTitle({
  title,
  subtitle,
  centered = true,
  className = "",
}: SectionTitleProps) {
  return (
    <div className={`mb-10 ${centered ? "text-center" : ""} ${className}`}>
      <h2 className="font-display text-3xl md:text-4xl font-bold text-text tracking-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-text-light text-lg max-w-2xl mx-auto leading-relaxed">
          {subtitle}
        </p>
      )}
      <div
        className={`mt-4 h-0.5 w-16 bg-gradient-to-r from-primary to-rose rounded-full ${
          centered ? "mx-auto" : ""
        }`}
      />
    </div>
  );
}
