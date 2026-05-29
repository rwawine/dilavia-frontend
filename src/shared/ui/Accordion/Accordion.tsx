"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import styles from "./Accordion.module.css";

interface AccordionRowProps {
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  onClick: () => void;
}

const AccordionRow: React.FC<AccordionRowProps> = ({
  title,
  children,
  isOpen,
  onClick,
}) => {
  return (
    <div className={cn(styles.row, isOpen && styles.rowOpen)}>
      <button
        type="button"
        className={styles.header}
        onClick={onClick}
        aria-expanded={isOpen}
      >
        <span className={styles.title}>{title}</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className={styles.iconWrapper}
        >
          <ChevronDown className="h-5 w-5" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className={styles.contentWrapper}
          >
            <div className={styles.content}>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export interface AccordionItem {
  title: string;
  content: string | React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  className?: string;
  allowMultiple?: boolean;
}

const Accordion: React.FC<AccordionProps> = ({
  items,
  className,
  allowMultiple = false
}) => {
  const [openIndexes, setOpenIndexes] = useState<number[]>([]);

  const handleClick = (index: number) => {
    if (allowMultiple) {
      setOpenIndexes(prev =>
        prev.includes(index)
          ? prev.filter(i => i !== index)
          : [...prev, index]
      );
    } else {
      setOpenIndexes(prev => prev.includes(index) ? [] : [index]);
    }
  };

  return (
    <div className={cn(styles.accordion, className)}>
      {items.map((item, index) => (
        <AccordionRow
          key={index}
          title={item.title}
          isOpen={openIndexes.includes(index)}
          onClick={() => handleClick(index)}
        >
          {item.content}
        </AccordionRow>
      ))}
    </div>
  );
};

export default Accordion;
