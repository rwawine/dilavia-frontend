import { useState, useCallback, useRef } from "react";

export function useProductGallery(hoverImages: string[]) {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
    const imageWrapperRef = useRef<HTMLDivElement>(null);
    const lastMouseXRef = useRef<number | null>(null);

    const validHoverImages = hoverImages.filter((img) => !failedImages.has(img));
    const activeHoverImages = validHoverImages.length > 0 ? validHoverImages : hoverImages.slice(0, 1);
    const showPagination = activeHoverImages.length > 1;

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>): void => {
        if (!isHovered || activeHoverImages.length <= 1 || !imageWrapperRef.current) {
            return;
        }

        const rect = imageWrapperRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const width = rect.width;

        if (lastMouseXRef.current === null) {
            lastMouseXRef.current = mouseX;
            return;
        }

        const minDistance = width * 0.15;
        const deltaX = Math.abs(mouseX - lastMouseXRef.current);

        if (deltaX > minDistance) {
            const zoneWidth = width / activeHoverImages.length;
            const currentZone = Math.min(
                Math.floor(mouseX / zoneWidth),
                activeHoverImages.length - 1,
            );

            if (currentZone !== currentImageIndex) {
                setCurrentImageIndex(currentZone);
                lastMouseXRef.current = mouseX;
            }
        }
    }, [isHovered, activeHoverImages.length, currentImageIndex]);

    const handleMouseEnter = useCallback((): void => {
        setIsHovered(true);
        setCurrentImageIndex(0);
        lastMouseXRef.current = null;
    }, []);

    const handleMouseLeave = useCallback((): void => {
        setIsHovered(false);
        setCurrentImageIndex(0);
        lastMouseXRef.current = null;
    }, []);

    const handleImageError = useCallback((imageSrc: string): void => {
        setFailedImages((prev) => new Set(prev).add(imageSrc));
    }, []);

    return {
        currentImageIndex,
        isHovered,
        hoverImages: activeHoverImages,
        showPagination,
        imageWrapperRef,
        handlers: {
            handleMouseMove,
            handleMouseEnter,
            handleMouseLeave,
            handleImageError,
        }
    };
}
