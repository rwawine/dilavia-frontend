"use client";

import React, { useState } from "react";
import styles from "./CopirateBlock.module.css";
import ModalWindow, { ModalContent } from "@/shared/ui/Modal/ModalWindow";
import { Button } from "@/shared/ui/Button";
import { Container } from "@/shared/ui/Container";
import { useDesignersStrings } from "@/app/providers/UiStringsProvider";
import type { DesignerIconKey } from "@/services/uiStrings";

const ICONS: Record<DesignerIconKey, React.ReactNode> = {
  partner: (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M30 10H10C6.68629 10 4 12.6863 4 16V24C4 27.3137 6.68629 30 10 30H30C33.3137 30 36 27.3137 36 24V16C36 12.6863 33.3137 10 30 10Z" stroke="currentColor" strokeWidth="2" />
      <path d="M15 20L18 23L25 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  comfort: (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 12H32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 20H32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 28H32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="14" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="26" cy="20" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="14" cy="28" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  ),
  support: (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="24" height="24" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M14 20L18 24L26 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  match: (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 20H28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M20 12L20 28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="20" cy="20" r="12" stroke="currentColor" strokeWidth="2" />
    </svg>
  ),
};

export default function CopirateBlock() {
  const s = useDesignersStrings();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const modalContent: ModalContent = {
    type: "form",
    title: s.modalTitle,
    buttonText: s.modalSubmitButton,
  };

  return (
    <section className={styles.copirate}>
      <Container>
        <div className={styles.collaboration}>
          <div className={styles.content}>
            <div>
              <h2 className={styles.title}>{s.title}</h2>
              <p className={styles.description}>{s.description}</p>
            </div>
            <Button.Root className={styles.btn} onClick={() => setIsModalOpen(true)}>
              {s.ctaButton}
            </Button.Root>
          </div>
          <div className={styles.features}>
            {s.features.map((feature, idx) => (
              <div key={idx} className={styles.featureWrapper}>
                <div className={styles.feature}>
                  <div className={styles.front}>
                    <div className={styles.icon}>
                      {ICONS[feature.iconKey ?? "partner"]}
                    </div>
                    <h3 className={styles.featureTitle}>{feature.title}</h3>
                  </div>
                  <div className={styles.back}>
                    <h3 className={styles.backTitle}>{feature.title}</h3>
                    {feature.description && (
                      <p className={styles.featureDescription}>{feature.description}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>

      <ModalWindow
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        content={modalContent}
      />
    </section>
  );
}
