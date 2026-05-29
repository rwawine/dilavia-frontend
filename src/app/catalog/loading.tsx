import { ProductGridSkeleton } from "@/shared/ui/Skeleton";
import styles from "./page.module.css";

export default function CatalogLoading() {
  return (
    <div className={styles.catalogContainer}>
      {/* PageHeader skeleton */}
      <div style={{ paddingTop: "100px", paddingBottom: "40px", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
        {/* breadcrumbs */}
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {[80, 16, 60, 16, 90].map((w, i) => (
            <div
              key={i}
              style={{
                height: "14px",
                width: `${w}px`,
                borderRadius: "4px",
                background: "#f2f3f5",
                position: "relative",
                overflow: "hidden",
              }}
              className="skeleton-shimmer"
            />
          ))}
        </div>
        {/* title */}
        <div style={{ height: "44px", width: "380px", maxWidth: "90%", borderRadius: "8px", background: "#f2f3f5", overflow: "hidden", position: "relative" }} />
        {/* description */}
        <div style={{ height: "18px", width: "280px", maxWidth: "80%", borderRadius: "6px", background: "#f2f3f5" }} />
      </div>

      {/* Sort bar skeleton */}
      <div className={styles.sortContainer}>
        <div style={{ height: "38px", width: "120px", borderRadius: "8px", background: "#f2f3f5" }} />
        <div style={{ height: "38px", width: "180px", borderRadius: "8px", background: "#f2f3f5" }} />
      </div>

      {/* Product grid skeleton */}
      <div className={styles.catalogContent}>
        <ProductGridSkeleton count={8} />
      </div>

      <style>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
        [style*="f2f3f5"] {
          position: relative;
          overflow: hidden;
        }
        [style*="f2f3f5"]::after {
          content: "";
          position: absolute;
          inset: 0;
          transform: translateX(-100%);
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent);
          animation: shimmer 1.5s infinite;
        }
      `}</style>
    </div>
  );
}
