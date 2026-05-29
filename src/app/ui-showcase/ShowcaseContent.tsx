"use client";

import { useState } from "react";
import {
    Button,
    ButtonGroup,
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
import * as Alert from "@/shared/ui/Alert";
import styles from "./page.module.css";

function ToastDemo() {
    const { success, error, warning, info } = useToast();

    return (
        <div className={styles.demoRow}>
            <Button.Root onClick={() => success("Успешно сохранено!")}>
                Success
            </Button.Root>
            <Button.Root
                variant="error"
                onClick={() => error("Произошла ошибка")}
            >
                Error
            </Button.Root>
            <Button.Root
                variant="neutral"
                mode="lighter"
                onClick={() => warning("Внимание!")}
            >
                Warning
            </Button.Root>
            <Button.Root variant="neutral" mode="stroke" onClick={() => info("Информация")}>
                Info
            </Button.Root>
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
                            <Button.Root variant="primary">Primary</Button.Root>
                            <Button.Root variant="neutral" mode="lighter">Secondary</Button.Root>
                            <Button.Root variant="neutral" mode="stroke">Outline</Button.Root>
                            <Button.Root variant="neutral" mode="ghost">Ghost</Button.Root>
                            <Button.Root variant="error">Destructive</Button.Root>
                        </div>
                    </div>

                    <div className={styles.subsection}>
                        <h3>Sizes</h3>
                        <div className={styles.demoRow}>
                            <Button.Root>Small</Button.Root>
                            <Button.Root>Medium</Button.Root>
                            <Button.Root>Large</Button.Root>
                        </div>
                    </div>

                    <div className={styles.subsection}>
                        <h3>States</h3>
                        <div className={styles.demoRow}>
                            <Button.Root disabled>Disabled</Button.Root>
                            <Button.Root>Loading</Button.Root>
                            <Button.Root className="w-full">Full Width</Button.Root>
                        </div>
                    </div>
                </section>

                {/* Button Group */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Button Group</h2>
                    <div className={styles.demoRow}>
                        <ButtonGroup>
                            <Button.Root variant="neutral" mode="stroke">Left</Button.Root>
                            <Button.Root variant="neutral" mode="stroke">Center</Button.Root>
                            <Button.Root variant="neutral" mode="stroke">Right</Button.Root>
                        </ButtonGroup>
                    </div>
                </section>

                {/* Alerts */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Alert</h2>
                    <div className={styles.demoColumn}>
                        <Alert.Root variant="filled" status="information">
                            <Alert.Icon />
                            <div className="flex w-full flex-col gap-2.5">
                                <div className="flex w-full flex-col gap-1">
                                    <div className="text-label-sm">Default</div>
                                    <div className="text-paragraph-sm text-text-sub-600">Это стандартное уведомление</div>
                                </div>
                            </div>
                        </Alert.Root>
                        <Alert.Root variant="filled" status="success">
                            <Alert.Icon />
                            <div className="flex w-full flex-col gap-2.5">
                                <div className="flex w-full flex-col gap-1">
                                    <div className="text-label-sm">Успех</div>
                                    <div className="text-paragraph-sm text-text-sub-600">Операция выполнена успешно</div>
                                </div>
                            </div>
                        </Alert.Root>
                        <Alert.Root variant="filled" status="warning">
                            <Alert.Icon />
                            <div className="flex w-full flex-col gap-2.5">
                                <div className="flex w-full flex-col gap-1">
                                    <div className="text-label-sm">Внимание</div>
                                    <div className="text-paragraph-sm text-text-sub-600">Требуется ваше внимание</div>
                                </div>
                            </div>
                        </Alert.Root>
                        <Alert.Root variant="filled" status="error">
                            <Alert.Icon />
                            <div className="flex w-full flex-col gap-2.5">
                                <div className="flex w-full flex-col gap-1">
                                    <div className="text-label-sm">Ошибка</div>
                                    <div className="text-paragraph-sm text-text-sub-600">Что-то пошло не так</div>
                                </div>
                            </div>
                        </Alert.Root>
                        <Alert.Root variant="filled" status="information">
                            <Alert.Icon />
                            <div className="flex w-full flex-col gap-2.5">
                                <div className="flex w-full flex-col gap-1">
                                    <div className="text-label-sm">Информация</div>
                                    <div className="text-paragraph-sm text-text-sub-600">Полезная информация для пользователя</div>
                                </div>
                            </div>
                        </Alert.Root>
                        <Alert.Root variant="filled" status="success">
                            <Alert.Icon />
                            <div className="flex w-full flex-col gap-2.5">
                                <div className="flex w-full flex-col gap-1">
                                    <div className="text-label-sm">Закрытие</div>
                                    <div className="text-paragraph-sm text-text-sub-600">Alert с кнопкой закрытия</div>
                                </div>
                            </div>
                            <Alert.CloseIcon />
                        </Alert.Root>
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
                            <Badge>Small</Badge>
                            <Badge>Medium</Badge>
                            <Badge>Large</Badge>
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
                            <Toggle checked label="Small" />
                            <Toggle checked label="Medium" />
                            <Toggle checked label="Large" />
                        </div>
                        <Toggle disabled label="Disabled" />
                    </div>
                </section>

                {/* Tooltip */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Tooltip</h2>
                    <div className={styles.demoRow}>
                        <Tooltip content="Подсказка сверху" position="top">
                            <Button.Root variant="neutral" mode="stroke">Top</Button.Root>
                        </Tooltip>
                        <Tooltip content="Подсказка снизу" position="bottom">
                            <Button.Root variant="neutral" mode="stroke">Bottom</Button.Root>
                        </Tooltip>
                        <Tooltip content="Подсказка слева" position="left">
                            <Button.Root variant="neutral" mode="stroke">Left</Button.Root>
                        </Tooltip>
                        <Tooltip content="Подсказка справа" position="right">
                            <Button.Root variant="neutral" mode="stroke">Right</Button.Root>
                        </Tooltip>
                    </div>
                </section>

                {/* Alert Dialog */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Alert Dialog</h2>
                    <div className={styles.demoRow}>
                        <Button.Root onClick={() => setDialogOpen(true)}>Open Dialog</Button.Root>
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
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="demo-input" className="text-label-sm text-text-strong-950">
                                Email
                            </label>
                            <Input.Root>
                                <Input.Wrapper>
                                    <Input.Input
                                        id="demo-input"
                                        placeholder="example@mail.com"
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                    />
                                </Input.Wrapper>
                            </Input.Root>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="demo-input-error" className="text-label-sm text-text-strong-950">
                                С ошибкой
                            </label>
                            <Input.Root hasError>
                                <Input.Wrapper>
                                    <Input.Input
                                        id="demo-input-error"
                                        value=""
                                        onChange={() => { }}
                                        aria-invalid
                                    />
                                </Input.Wrapper>
                            </Input.Root>
                            <span role="alert" className="text-paragraph-xs text-error-base">
                                Это поле обязательно
                            </span>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="demo-input-disabled" className="text-label-sm text-text-strong-950">
                                Disabled
                            </label>
                            <Input.Root>
                                <Input.Wrapper>
                                    <Input.Input
                                        id="demo-input-disabled"
                                        value="Недоступно"
                                        onChange={() => { }}
                                        disabled
                                    />
                                </Input.Wrapper>
                            </Input.Root>
                        </div>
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
