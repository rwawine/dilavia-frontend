import { useState, useCallback, useRef, useEffect } from "react";
import { ContactFormData, ServerActionResponse } from "@/shared/lib/validation/schemas";

interface UseContactModalOptions {
    onSuccess?: (result: ServerActionResponse) => void;
    onError?: (error: ServerActionResponse) => void;
    onSubmit?: (data: ContactFormData) => void;
}

export function useContactModal(options: UseContactModalOptions = {}) {
    const [isOpen, setIsOpen] = useState(false);
    const [modalConfig, setModalConfig] = useState({
        title: "Свяжитесь с нами",
        description: "Заполните форму ниже, и мы свяжемся с вами в ближайшее время",
        showPhone: true,
        showTopic: true,
        contactDropdownItems: [
            { label: "Сотрудничество", value: "cooperation" },
            { label: "Вопрос по заказу", value: "order_question" },
            { label: "Вопрос по товару", value: "product_question" },
            { label: "Другое", value: "other" },
        ],
    });

    // Use ref to keep latest options without triggering re-renders of callbacks
    const optionsRef = useRef(options);

    // Update ref when options change
    useEffect(() => {
        optionsRef.current = options;
    }, [options]);

    const openModal = useCallback((config?: Partial<typeof modalConfig>) => {
        if (config) {
            setModalConfig((prev) => ({ ...prev, ...config }));
        }
        setIsOpen(true);
    }, []);

    const closeModal = useCallback(() => {
        setIsOpen(false);
    }, []);

    const handleSuccess = useCallback(
        (result: ServerActionResponse) => {
            if (optionsRef.current.onSuccess) {
                optionsRef.current.onSuccess(result);
            }
            // Автоматически закрываем модальное окно при успешной отправке
            setTimeout(() => {
                closeModal();
            }, 2000);
        },
        [closeModal],
    );

    const handleError = useCallback((error: ServerActionResponse) => {
        if (optionsRef.current.onError) {
            optionsRef.current.onError(error);
        }
    }, []);

    const handleSubmit = useCallback((data: ContactFormData) => {
        if (optionsRef.current.onSubmit) {
            optionsRef.current.onSubmit(data);
        }
    }, []);

    return {
        isOpen,
        modalConfig,
        openModal,
        closeModal,
        handleSuccess,
        handleError,
        handleSubmit,
    };
}
