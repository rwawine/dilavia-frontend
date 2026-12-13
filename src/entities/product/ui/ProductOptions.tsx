"use client";
import React from "react";
import { Dimension, AdditionalOption } from "@/entities/product";
import { Select } from "@/shared/ui/Select";

interface ProductOptionsProps {
  dimensions: Dimension[];
  onDimensionSelect: (dimension: Dimension) => void;
  selectedDimension?: Dimension;
  onAdditionalOptionsChange: (options: AdditionalOption[]) => void;
  selectedAdditionalOptions: AdditionalOption[];
  /** Своя подпись размера в списке (например, со спальным местом). Если вернёт null, подпись обычная. */
  getDimensionLabel?: (dimension: Dimension) => string | null;
}


export default function ProductOptions({
  dimensions,
  onDimensionSelect,
  selectedDimension,
  onAdditionalOptionsChange,
  selectedAdditionalOptions,
  getDimensionLabel,
}: ProductOptionsProps) {
  const handleDimSelect = (dimId: string) => {
    const dim = dimensions.find(d => (d.id ? String(d.id) : `${d.width}x${d.length}`) === dimId);
    if (dim) onDimensionSelect(dim);
  };

  const availableAdditionalOptions = selectedDimension?.additionalOptions || [];

  // Prepare options for Select
  const multiSelectOptions = availableAdditionalOptions.map((opt) => ({
    value: opt.name,
    label: opt.name,
  }));

  const dimensionOptions = dimensions.map((dim) => ({
    value: dim.id ? String(dim.id) : `${dim.width}x${dim.length}`,
    label: getDimensionLabel?.(dim) ?? `${dim.width}x${dim.length}`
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
    <div className="flex flex-col gap-4" style={{ position: "relative", zIndex: 2 }}>
      {dimensions.length > 1 && (
        <Select
          id="dimension-select"
          label="Размер:"
          options={dimensionOptions}
          value={selectedDimension ? (selectedDimension.id ? String(selectedDimension.id) : `${selectedDimension.width}x${selectedDimension.length}`) : ""}
          onChange={handleDimSelect}
          placeholder="Выберите размер"
        />
      )}

      {availableAdditionalOptions.length > 0 && (
        <Select
          id="additional-options"
          label="Доп. опции:"
          options={multiSelectOptions}
          value={selectedValues}
          onChange={handleMultiSelectChange}
          placeholder="Выберите опции"
          multiple={true}
        />
      )}
    </div>
  );
}
