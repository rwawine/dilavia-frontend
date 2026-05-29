"use client";

import { Root as ButtonRoot } from "@/shared/ui/Button/Button";
import { useRouter } from "next/navigation";

export function BackToBlogButton() {
  const router = useRouter();

  return (
    <ButtonRoot
      variant="primary"
      mode="filled"
      onClick={() => {
        window.scrollTo({ top: 0, behavior: "instant" });
        router.push("/blog");
      }}
    >
      Вернуться в блог
    </ButtonRoot>
  );
}
