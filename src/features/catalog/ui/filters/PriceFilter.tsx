import React from "react";
import { Input } from "@/shared/ui";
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
        <Input.Root>
          <Input.Wrapper>
            <Input.InlineAffix>от</Input.InlineAffix>
            <Input.Input
              id="price-min"
              name="price-min"
              type="text"
              inputMode="numeric"
              aria-label="Минимальная цена"
              value={formatPrice(priceRange[0])}
              onChange={(e) => onPriceInput(0, e.target.value)}
            />
          </Input.Wrapper>
        </Input.Root>
        <Input.Root>
          <Input.Wrapper>
            <Input.InlineAffix>до</Input.InlineAffix>
            <Input.Input
              id="price-max"
              name="price-max"
              type="text"
              inputMode="numeric"
              aria-label="Максимальная цена"
              value={formatPrice(priceRange[1])}
              onChange={(e) => onPriceInput(1, e.target.value)}
            />
          </Input.Wrapper>
        </Input.Root>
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
