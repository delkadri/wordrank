export default function SectionCard({ children, className = '' }) {
  return (
    <section
      className={`wr-card-shell rounded-[1.8rem] p-5 sm:rounded-[2rem] sm:p-6 lg:p-7 ${className}`}
    >
      {children}
    </section>
  );
}
