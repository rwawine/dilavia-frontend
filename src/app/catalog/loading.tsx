
import { ProductGridSkeleton } from "@/shared/ui/Skeleton";
import styles from "./page.module.css";

export default function CatalogLoading() {
    return (
        <div className={styles.catalogContainer}>
            <div className={styles.catalogContent}>
                <div style={{ marginBottom: 20 }}>
                    {/* Header Skeleton */}
                    <div style={{ height: 40, width: 200, background: '#eee', borderRadius: 8, marginBottom: 10 }}></div>
                </div>

                {/* Reusing shared ProductGridSkeleton which matches card layout */}
                <ProductGridSkeleton count={12} />
            </div>
        </div>
    );
}
