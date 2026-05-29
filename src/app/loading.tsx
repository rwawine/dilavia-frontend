
import { Skeleton } from "@/shared/ui/Skeleton";

export default function Loading() {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col gap-8">
                {/* Header-like skeleton */}
                <div className="space-y-4">
                    <Skeleton height={40} width="60%" borderRadius={8} />
                    <Skeleton height={20} width="40%" borderRadius={4} />
                </div>

                {/* Content mock */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {Array.from({ length: 9 }).map((_, i) => (
                        <div key={i} className="space-y-4">
                            <Skeleton height={200} borderRadius={12} />
                            <div className="space-y-2">
                                <Skeleton height={20} width="80%" borderRadius={4} />
                                <Skeleton height={20} width="60%" borderRadius={4} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
