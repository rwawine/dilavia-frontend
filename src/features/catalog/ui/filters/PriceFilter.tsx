import React from "react";
import { Input } from "@/shared/ui/Input/Input";
import { Slider } from "@/shared/ui/Slider";
import styles from "../CatalogFilters.module.css";

interface PriceFilterProps {
  priceRange: [number, number];
  priceRangeData: [number, number];
  onPriceInput: (index: 0 | 1, value: string) => void;
  onPriceSlider: (index: 0 | 1, value: number) => void;
}

export const PriceFilter = ({
  priceRange,
  priceRangeData,
  onPriceInput,
  onPriceSlider,
}: PriceFilterProps) => {
  // Format price for display
  const formatPrice = (price: number) => {
    return price.toLocaleString("ru-RU");
  };

  return (
    <>
      <div className={styles.priceInputs}>
        <Input
          id="price-min"
          label="от"
          type="text"
          value={formatPrice(priceRange[0])}
          onChange={(value) => onPriceInput(0, value)}
          className={styles.priceInputField}
        />
        <Input
          id="price-max"
          label="до"
          type="text"
          value={formatPrice(priceRange[1])}
          onChange={(value) => onPriceInput(1, value)}
          className={styles.priceInputField}
        />
      </div>

      <div className={styles.rangeSliderContainer}>
        <Slider
          defaultValue={[priceRangeData[0], priceRangeData[1]]}
          min={priceRangeData[0]}
          max={priceRangeData[1]}
          step={100}
          value={[priceRange[0], priceRange[1]]}
          onValueChange={(value) => {
            onPriceSlider(0, value[0]);
            onPriceSlider(1, value[1]);
          }}
          className={styles.rangeSlider}
        />
      </div>
    </>
  );
};
