
import { Skeleton } from "@/shared/ui/Skeleton";
import styles from "./BlogPost.module.css";

export default function BlogLoading() {
    return (
        <div className={styles.blog}>
            <div className={styles.blog__header}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
                    <Skeleton height={60} width={300} borderRadius={8} />
                </div>
            </div>

            <div className={styles.blog__grid}>
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className={styles.blog_card}>
                        <div className={styles.blog_card__image}>
                            <Skeleton height="100%" width="100%" borderRadius={0} />
                        </div>
                        <div className={styles.blog_card__content}>
                            <Skeleton height={20} width={100} borderRadius={4} className="mb-2" />
                            <Skeleton height={28} width="90%" borderRadius={4} className="mb-4" />
                            <Skeleton height={60} width="100%" borderRadius={4} className="mb-4" />
                            <Skeleton height={20} width={80} borderRadius={4} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
