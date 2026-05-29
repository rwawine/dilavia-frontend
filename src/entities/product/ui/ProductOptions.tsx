"use client";
import React, { useState, useRef, useEffect } from "react";
import { Dimension, AdditionalOption } from "@/entities/product";
import styles from "./ProductOptions.module.css";
import {
  MultiSelect,
  MultiSelectOption,
} from "@/shared/ui/MultiSelect/MultiSelect";

interface ProductOptionsProps {
  dimensions: Dimension[];
  onDimensionSelect: (dimension: Dimension) => void;
  selectedDimension?: Dimension;
  onAdditionalOptionsChange: (options: AdditionalOption[]) => void;
  selectedAdditionalOptions: AdditionalOption[];
}

const ArrowIcon = () => (
  <svg
    className={styles.dropdownArrow}
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M4 6L8 10L12 6"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function ProductOptions({
  dimensions,
  onDimensionSelect,
  selectedDimension,
  onAdditionalOptionsChange,
  selectedAdditionalOptions,
}: ProductOptionsProps) {
  const [isDimOpen, setIsDimOpen] = useState(false);
  const dimDropdownRef = useRef<HTMLDivElement>(null);

  const availableAdditionalOptions = selectedDimension?.additionalOptions || [];

  const handleDimSelect = (dim: Dimension) => {
    onDimensionSelect(dim);
    setIsDimOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dimDropdownRef.current &&
        !dimDropdownRef.current.contains(event.target as Node)
      ) {
        setIsDimOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Prepare options for MultiSelect
  const multiSelectOptions: MultiSelectOption[] =
    availableAdditionalOptions.map((opt) => ({
      value: opt.name,
      label: opt.name, // Display name as label. If price is needed in label, we can add it here.
    }));

  // Prepare selected values for MultiSelect
  const selectedValues = selectedAdditionalOptions.map((opt) => opt.name);

  // Handle changes from MultiSelect
  const handleMultiSelectChange = (newValues: string[]) => {
    // Find the full option objects based on the selected names
    const newSelectedOptions = availableAdditionalOptions.filter((opt) =>
      newValues.includes(opt.name),
    );
    onAdditionalOptionsChange(newSelectedOptions);
  };

  return (
    <>
      {dimensions.length > 1 && (
        <div className={styles.optionGroup}>
          <span className={styles.optionLabel}>Размер:</span>
          <div
            className={styles.customDropdown}
            ref={dimDropdownRef}
            data-is-open={isDimOpen}
          >
            <button
              className={styles.dropdownButton}
              onClick={() => setIsDimOpen(!isDimOpen)}
            >
              <span>
                {selectedDimension
                  ? `${selectedDimension.width}x${selectedDimension.length}`
                  : "Выберите размер"}
              </span>
              <ArrowIcon />
            </button>
            {isDimOpen && (
              <ul className={styles.dropdownList}>
                {dimensions.map((dim, index) => (
                  <li
                    key={dim.id ? `dim-${dim.id}` : `dim-idx-${index}`}
                    className={styles.dropdownItem}
                    onClick={() => handleDimSelect(dim)}
                  >
                    {dim.width}x{dim.length}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {availableAdditionalOptions.length > 0 && (
        <div className={styles.optionGroup}>
          <span className={styles.optionLabel}>Доп. опции:</span>
          <MultiSelect
            id="additional-options"
            options={multiSelectOptions}
            value={selectedValues}
            onChange={handleMultiSelectChange}
            placeholder="Выберите опции"
            className={styles.multiSelectWrapper}
          />
        </div>
      )}
    </>
  );
}
