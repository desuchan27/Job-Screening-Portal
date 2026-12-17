"use client";

import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  buttonText?: string;
}

export function SuccessModal({
  isOpen,
  onClose,
  title,
  message,
  buttonText = "Okay",
}: SuccessModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="animate-in fade-in zoom-in w-full max-w-md rounded-lg bg-white p-6 shadow-xl duration-200">
        <div className="flex flex-col items-center text-center">
          <div className="bg-accent/10 mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <CheckCircle className="text-accent h-10 w-10" />
          </div>

          <h3 className="text-md mb-2 font-bold text-gray-900 md:text-2xl">{title}</h3>

          <p className="mb-6 text-gray-600">{message}</p>

          <Button variant="primary" onClick={onClose} className="w-full">
            {buttonText}
          </Button>
        </div>
      </div>
    </div>
  );
}
