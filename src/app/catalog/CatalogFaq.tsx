"use client";
import React from "react";
import Accordion from "@/shared/ui/Accordion/Accordion";
import styles from "./page.module.css";

interface FaqItem {
    question: string;
    answer: string;
}

interface CatalogFaqProps {
    faq: FaqItem[];
}

export function CatalogFaq({ faq }: CatalogFaqProps) {
    if (!faq || faq.length === 0) return null;

    return (
        <div className={styles.faqSection}>
            <h2>Частые вопросы</h2>
            <Accordion
                items={faq.map(item => ({ title: item.question, content: item.answer }))}
                allowMultiple
            />
        </div>
    );
}
