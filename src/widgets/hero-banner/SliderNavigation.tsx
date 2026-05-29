import type { SliderControls } from "@/types";
import styles from "./SliderHeroBanner.module.css";
import { Button } from "@/shared/ui/Button";

interface SliderNavigationProps {
  slidesCount: number;
  currentSlide: number;
  isAutoPlaying: boolean;
  controls: Pick<SliderControls, "goToSlide" | "goToPrev" | "goToNext">;
}

export function SliderNavigation({
  slidesCount,
  currentSlide,
  isAutoPlaying,
  controls,
}: SliderNavigationProps) {
  if (slidesCount <= 1) return null;

  return (
    <>
      {/* Навигационные кнопки */}
      <div className={styles.navigationWrapper}>
        <Button.Root
          className={styles.navButton}
          onClick={controls.goToPrev}
          aria-label="Предыдущий слайд"
          type="button"
          variant="neutral"
          mode="ghost"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </Button.Root>
        <Button.Root
          className={styles.navButton}
          onClick={controls.goToNext}
          aria-label="Следующий слайд"
          type="button"
          variant="neutral"
          mode="ghost"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </Button.Root>
      </div>

      {/* Буллеты */}
      <div className={styles.bullets}>
        {Array.from({ length: slidesCount }, (_, index) => (
          <Button.Root
            key={index}
            className={`${styles.bullet} ${index === currentSlide ? styles.bulletActive : ""
              } ${index === currentSlide && isAutoPlaying ? styles.bulletPlaying : ""}`}
            onClick={() => controls.goToSlide(index)}
            aria-label={`Перейти к слайду ${index + 1}`}
            aria-current={index === currentSlide ? "true" : "false"}
            type="button"
            variant="neutral"
            mode="ghost"
          >
            <div className={styles.bulletBar} key={currentSlide} />
          </Button.Root>
        ))}
      </div>
    </>
  );
}
