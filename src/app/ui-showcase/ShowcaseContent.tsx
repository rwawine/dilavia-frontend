"use client";

import { useState } from "react";
import {
    Button,
    ButtonGroup,
    Alert,
    Badge,
    Toggle,
    Tooltip,
    AlertDialog,
    ToastProvider,
    useToast,
    Input,
    Select,
    Tabs,
} from "@/shared/ui";
import styles from "./page.module.css";

function ToastDemo() {
    const { success, error, warning, info } = useToast();

    return (
        <div className={styles.demoRow}>
            <Button size="sm" onClick={() => success("Успешно сохранено!")}>
                Success
            </Button>
            <Button
                size="sm"
                variant="destructive"
                onClick={() => error("Произошла ошибка")}
            >
                Error
            </Button>
            <Button
                size="sm"
                variant="secondary"
                onClick={() => warning("Внимание!")}
            >
                Warning
            </Button>
            <Button size="sm" variant="outline" onClick={() => info("Информация")}>
                Info
            </Button>
        </div>
    );
}

export default function ShowcaseContent() {
    const [toggleChecked, setToggleChecked] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [inputValue, setInputValue] = useState("");
    const [selectValue, setSelectValue] = useState("");
    const [activeTab, setActiveTab] = useState("tab1");

    return (
        <ToastProvider>
            <div className={styles.container}>
                <h1 className={styles.title}>UI Components Showcase</h1>
                <p className={styles.subtitle}>
                    Все компоненты дизайн-системы в одном месте
                </p>

                {/* Buttons */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Button</h2>

                    <div className={styles.subsection}>
                        <h3>Variants</h3>
                        <div className={styles.demoRow}>
                            <Button variant="primary">Primary</Button>
                            <Button variant="secondary">Secondary</Button>
                            <Button variant="outline">Outline</Button>
                            <Button variant="ghost">Ghost</Button>
                            <Button variant="destructive">Destructive</Button>
                        </div>
                    </div>

                    <div className={styles.subsection}>
                        <h3>Sizes</h3>
                        <div className={styles.demoRow}>
                            <Button size="sm">Small</Button>
                            <Button size="md">Medium</Button>
                            <Button size="lg">Large</Button>
                        </div>
                    </div>

                    <div className={styles.subsection}>
                        <h3>States</h3>
                        <div className={styles.demoRow}>
                            <Button disabled>Disabled</Button>
                            <Button loading>Loading</Button>
                            <Button fullWidth>Full Width</Button>
                        </div>
                    </div>
                </section>

                {/* Button Group */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Button Group</h2>
                    <div className={styles.demoRow}>
                        <ButtonGroup>
                            <Button variant="outline">Left</Button>
                            <Button variant="outline">Center</Button>
                            <Button variant="outline">Right</Button>
                        </ButtonGroup>
                    </div>
                </section>

                {/* Alerts */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Alert</h2>
                    <div className={styles.demoColumn}>
                        <Alert variant="default" title="Default">
                            Это стандартное уведомление
                        </Alert>
                        <Alert variant="success" title="Успех">
                            Операция выполнена успешно
                        </Alert>
                        <Alert variant="warning" title="Внимание">
                            Требуется ваше внимание
                        </Alert>
                        <Alert variant="error" title="Ошибка">
                            Что-то пошло не так
                        </Alert>
                        <Alert variant="info" title="Информация">
                            Полезная информация для пользователя
                        </Alert>
                        <Alert variant="success" onClose={() => { }}>
                            Alert с кнопкой закрытия
                        </Alert>
                    </div>
                </section>

                {/* Badges */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Badge</h2>

                    <div className={styles.subsection}>
                        <h3>Variants</h3>
                        <div className={styles.demoRow}>
                            <Badge variant="default">Default</Badge>
                            <Badge variant="primary">Primary</Badge>
                            <Badge variant="secondary">Secondary</Badge>
                            <Badge variant="success">Success</Badge>
                            <Badge variant="warning">Warning</Badge>
                            <Badge variant="error">Error</Badge>
                        </div>
                    </div>

                    <div className={styles.subsection}>
                        <h3>Sizes</h3>
                        <div className={styles.demoRow}>
                            <Badge size="sm">Small</Badge>
                            <Badge size="md">Medium</Badge>
                            <Badge size="lg">Large</Badge>
                        </div>
                    </div>
                </section>

                {/* Toggle */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Toggle</h2>
                    <div className={styles.demoColumn}>
                        <Toggle
                            checked={toggleChecked}
                            onChange={setToggleChecked}
                            label={toggleChecked ? "Включено" : "Выключено"}
                        />
                        <div className={styles.demoRow}>
                            <Toggle size="sm" checked label="Small" />
                            <Toggle size="md" checked label="Medium" />
                            <Toggle size="lg" checked label="Large" />
                        </div>
                        <Toggle disabled label="Disabled" />
                    </div>
                </section>

                {/* Tooltip */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Tooltip</h2>
                    <div className={styles.demoRow}>
                        <Tooltip content="Подсказка сверху" position="top">
                            <Button variant="outline">Top</Button>
                        </Tooltip>
                        <Tooltip content="Подсказка снизу" position="bottom">
                            <Button variant="outline">Bottom</Button>
                        </Tooltip>
                        <Tooltip content="Подсказка слева" position="left">
                            <Button variant="outline">Left</Button>
                        </Tooltip>
                        <Tooltip content="Подсказка справа" position="right">
                            <Button variant="outline">Right</Button>
                        </Tooltip>
                    </div>
                </section>

                {/* Alert Dialog */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Alert Dialog</h2>
                    <div className={styles.demoRow}>
                        <Button onClick={() => setDialogOpen(true)}>Open Dialog</Button>
                    </div>
                    <AlertDialog
                        open={dialogOpen}
                        onOpenChange={setDialogOpen}
                        title="Вы уверены?"
                        description="Это действие нельзя отменить. Все данные будут удалены."
                        cancelLabel="Отмена"
                        confirmLabel="Удалить"
                        variant="destructive"
                        onConfirm={() => console.log("Confirmed")}
                    />
                </section>

                {/* Toast */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Toast (Sonner)</h2>
                    <ToastDemo />
                </section>

                {/* Input */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Input</h2>
                    <div className={styles.demoColumn}>
                        <Input
                            id="demo-input"
                            label="Email"
                            placeholder="example@mail.com"
                            value={inputValue}
                            onChange={setInputValue}
                        />
                        <Input
                            id="demo-input-error"
                            label="С ошибкой"
                            value=""
                            onChange={() => { }}
                            error="Это поле обязательно"
                        />
                        <Input
                            id="demo-input-disabled"
                            label="Disabled"
                            value="Недоступно"
                            onChange={() => { }}
                            disabled
                        />
                    </div>
                </section>

                {/* Select */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Select</h2>
                    <div className={styles.demoColumn}>
                        <Select
                            id="demo-select"
                            label="Выберите опцию"
                            value={selectValue}
                            onChange={setSelectValue}
                            options={[
                                { value: "option1", label: "Опция 1" },
                                { value: "option2", label: "Опция 2" },
                                { value: "option3", label: "Опция 3" },
                            ]}
                            placeholder="Выберите..."
                        />
                    </div>
                </section>

                {/* Tabs */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Tabs</h2>
                    <Tabs
                        tabs={[
                            { id: "tab1", label: "Вкладка 1" },
                            { id: "tab2", label: "Вкладка 2" },
                            { id: "tab3", label: "Вкладка 3" },
                        ]}
                        activeTab={activeTab}
                        onTabChange={setActiveTab}
                    >
                        {activeTab === "tab1" && <p>Содержимое первой вкладки</p>}
                        {activeTab === "tab2" && <p>Содержимое второй вкладки</p>}
                        {activeTab === "tab3" && <p>Содержимое третьей вкладки</p>}
                    </Tabs>
                </section>
            </div>
        </ToastProvider>
    );
}
