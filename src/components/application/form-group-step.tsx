"use client";

import { Input } from "@/components/ui/input";
import type {
  ApplicationFormGroup,
  ApplicationFormItem,
  FormResponseValue,
} from "@/types/application";
import { Sparkles } from "lucide-react";

interface FormGroupStepProps {
  group: ApplicationFormGroup;
  responses: Record<string, FormResponseValue>;
  updateResponses: (updates: Record<string, FormResponseValue>) => void;
  isPrefillLoading?: boolean;
  extractedData?: {
    dynamicFormValues?: Record<string, FormResponseValue>;
  } | null;
}

export function FormGroupStep({
  group,
  responses,
  updateResponses,
  isPrefillLoading = false,
  extractedData,
}: FormGroupStepProps) {
  const enabledItems = (group.items || []).filter((item) => item.isEnabled !== false);

  const handleInputChange = (fieldKey: string, value: FormResponseValue) => {
    updateResponses({ [fieldKey]: value });
  };

  const handleCheckboxChange = (fieldKey: string, option: string, checked: boolean) => {
    const currentValues = Array.isArray(responses[fieldKey]) ? [...responses[fieldKey]] : [];
    if (checked) {
      currentValues.push(option);
    } else {
      const index = currentValues.indexOf(option);
      if (index > -1) currentValues.splice(index, 1);
    }
    handleInputChange(fieldKey, currentValues);
  };

  const getFieldKey = (item: ApplicationFormItem) => {
    const rawValue = item.fieldKey || item.label || "";
    return rawValue
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_\s-]/g, "")
      .replace(/[\s-]+/g, "_");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-2 text-[1rem] font-bold text-gray-900 xl:mb-4 xl:text-[1.5rem]">
          {group.title || group.id}
        </h2>
        {group.description && <p className="text-[0.875rem] text-slate-600">{group.description}</p>}

        {isPrefillLoading && (
          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="mb-2 text-sm text-slate-700">
              Auto-filling fields from your uploaded document. Please wait...
            </p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div className="h-full w-2/3 animate-pulse rounded-full bg-linear-to-r from-blue-500 to-cyan-400" />
            </div>
          </div>
        )}

        {extractedData?.dynamicFormValues && !isPrefillLoading && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3">
            <Sparkles className="h-4 w-4 text-blue-600" />
            <p className="text-sm text-blue-800">
              We&apos;ve pre-filled some fields from your uploaded documents. Please review and edit
              as needed.
            </p>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {enabledItems.map((item, idx) => {
          const fieldKey = getFieldKey(item);
          const value = responses[fieldKey] || "";

          if (
            item.type === "text" ||
            item.type === "textarea" ||
            item.type === "email" ||
            item.type === "tel"
          ) {
            return (
              <div key={idx} className="space-y-2">
                <Input
                  label={item.label || "Text Field"}
                  isMandatory={item.isMandatory}
                  type={
                    item.type === "textarea" || item.type === "tel"
                      ? "text"
                      : (item.type as "email" | "text")
                  }
                  variant={item.type === "textarea" ? "textarea" : "default"}
                  rows={item.type === "textarea" ? 4 : undefined}
                  value={String(value)}
                  onChange={(e) => handleInputChange(fieldKey, e.target.value)}
                  placeholder={item.description || `Enter ${item.label}`}
                />
              </div>
            );
          }

          if (item.type === "radio") {
            return (
              <div key={idx} className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700">
                  {item.label}
                  {item.isMandatory ? (
                    <span className="ml-1 text-red-500">*</span>
                  ) : (
                    <span className="ml-1 text-xs font-normal text-gray-400">(optional)</span>
                  )}
                </label>
                {item.description && <p className="text-xs text-gray-500">{item.description}</p>}
                <div className="space-y-2">
                  {item.options?.map((option) => (
                    <label
                      key={option}
                      className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 transition-colors hover:bg-gray-50"
                    >
                      <input
                        type="radio"
                        name={fieldKey}
                        value={option}
                        checked={value === option}
                        onChange={(e) => handleInputChange(fieldKey, e.target.value)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          }

          if (item.type === "multiCheckbox") {
            const currentArrayValue = Array.isArray(value) ? value : [];
            return (
              <div key={idx} className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700">
                  {item.label}
                  {item.isMandatory ? (
                    <span className="ml-1 text-red-500">*</span>
                  ) : (
                    <span className="ml-1 text-xs font-normal text-gray-400">(optional)</span>
                  )}
                </label>
                {item.description && <p className="text-xs text-gray-500">{item.description}</p>}
                <div className="space-y-2">
                  {item.options?.map((option) => (
                    <label
                      key={option}
                      className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 transition-colors hover:bg-gray-50"
                    >
                      <input
                        type="checkbox"
                        value={option}
                        checked={currentArrayValue.includes(option)}
                        onChange={(e) => handleCheckboxChange(fieldKey, option, e.target.checked)}
                        className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          }

          if (item.type === "consent") {
            return (
              <div key={idx} className="space-y-4 border-t border-gray-200 pt-6">
                {item.label && (
                  <h3 className="text-lg font-semibold text-gray-800">{item.label}</h3>
                )}
                {item.description && (
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <p className="text-sm leading-relaxed text-gray-700">{item.description}</p>
                  </div>
                )}
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(e) => handleInputChange(fieldKey, e.target.checked)}
                    className="mt-1 h-4 w-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">
                    I agree and consent
                    {item.isMandatory ? (
                      <span className="ml-1 text-red-500">*</span>
                    ) : (
                      <span className="ml-1 text-xs font-normal text-gray-400">(optional)</span>
                    )}
                  </span>
                </label>
              </div>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
}
