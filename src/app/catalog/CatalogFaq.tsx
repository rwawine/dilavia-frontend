"use client";
import React from "react";
import * as Accordion from "@/shared/ui/Accordion";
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
            <Accordion.Root type="multiple">
                {faq.map((item, index) => (
                    <Accordion.Item key={index} value={`item-${index}`}>
                        <Accordion.Header>
                            <Accordion.Trigger>
                                {item.question}
                                <Accordion.Arrow />
                            </Accordion.Trigger>
                        </Accordion.Header>
                        <Accordion.Content>{item.answer}</Accordion.Content>
                    </Accordion.Item>
                ))}
            </Accordion.Root>
        </div>
    );
}
