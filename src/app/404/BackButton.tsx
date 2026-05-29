"use client";
import { useRouter } from "next/navigation";
import { Button } from "@/shared/ui";
import { useNotFoundStrings } from "@/app/providers/UiStringsProvider";

export default function BackButton() {
  const router = useRouter();
  const s = useNotFoundStrings();
  return (
    <Button.Root variant="neutral" mode="lighter" onClick={() => router.back()}>
      {s.backButton}
    </Button.Root>
  );
}
