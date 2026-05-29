import React, { ReactNode } from "react";
import styles from "../CatalogFilters.module.css";

interface FilterSectionProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
  className?: string; // For explicit style override if needed, though we use module CSS primarily
}

const ChevronIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg
    className={`${styles.chevronIcon} ${isOpen ? styles.chevronOpen : ""}`}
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

export const FilterSection = ({
  title,
  isOpen,
  onToggle,
  children,
}: FilterSectionProps) => {
  return (
    <div className={styles.filterSection}>
      <div className={styles.sectionHeader} onClick={onToggle}>
        <span>{title}</span>
        <ChevronIcon isOpen={isOpen} />
      </div>
      {isOpen && <div className={styles.sectionContent}>{children}</div>}
    </div>
  );
};
