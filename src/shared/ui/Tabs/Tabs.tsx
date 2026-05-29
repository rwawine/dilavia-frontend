"use client";

import { useState } from "react";
import styles from "./Tabs.module.css";

interface Tab {
  id: string;
  label: string;
  content?: React.ReactNode;
  disabled?: boolean;
}

interface TabsProps {
  tabs: Tab[];
  defaultActiveTab?: string;
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  variant?: "default" | "pills" | "underline";
  fullWidth?: boolean;
  className?: string;
  renderContent?: boolean;
  children?: React.ReactNode;
}

export function Tabs({
  tabs,
  defaultActiveTab,
  activeTab: controlledActiveTab,
  onTabChange,
  variant = "default",
  fullWidth = false,
  className,
  renderContent = true,
  children,
}: TabsProps) {
  const [internalActiveTab, setInternalActiveTab] = useState(
    defaultActiveTab || tabs[0]?.id,
  );

  const isControlled = controlledActiveTab !== undefined;
  const activeTab = isControlled ? controlledActiveTab : internalActiveTab;

  const handleTabClick = (tabId: string) => {
    if (!isControlled) {
      setInternalActiveTab(tabId);
    }
    onTabChange?.(tabId);
  };

  const getVariantClass = () => {
    switch (variant) {
      case "pills":
        return styles.tabsListPills;
      case "underline":
        return styles.tabsListUnderline;
      default:
        return "";
    }
  };

  const activeTabContent = tabs.find((tab) => tab.id === activeTab)?.content;

  return (
    <div className={`${styles.tabsContainer} ${className || ""}`}>
      <div
        className={`${styles.tabsList} ${getVariantClass()} ${fullWidth ? styles.tabsListFullWidth : ""}`}
        role="tablist"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
            className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ""}`}
            onClick={() => handleTabClick(tab.id)}
            disabled={tab.disabled}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>
      {renderContent && (activeTabContent || children) && (
        <div
          id={`tabpanel-${activeTab}`}
          role="tabpanel"
          className={styles.tabContent}
        >
          {activeTabContent || children}
        </div>
      )}
    </div>
  );
}
