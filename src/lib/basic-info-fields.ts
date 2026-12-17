
import type { ApplicationFormGroup } from "@/types/application";


export function normalizeFieldKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_\s-]/g, "")
    .replace(/[\s-]+/g, "_");
}

export const BASIC_INFO_ITEMS: NonNullable<ApplicationFormGroup["items"]> = [
  {
    type: "text",
    fieldKey: "first_name",
    label: "First Name",
    isEnabled: true,
    isMandatory: true,
    order: 0,
    description: "Enter your first name.",
  },
  {
    type: "text",
    fieldKey: "middle_initial",
    label: "Middle Initial",
    isEnabled: true,
    isMandatory: false,
    order: 1,
    description: "Enter your middle initial (optional).",
  },
  {
    type: "text",
    fieldKey: "last_name",
    label: "Last Name",
    isEnabled: true,
    isMandatory: true,
    order: 2,
    description: "Enter your last name.",
  },
  {
    type: "email",
    fieldKey: "email",
    label: "Email",
    isEnabled: true,
    isMandatory: true,
    order: 3,
    description: "Enter a valid email address.",
  },
  {
    type: "tel",
    fieldKey: "phone",
    label: "Phone",
    isEnabled: true,
    isMandatory: true,
    order: 4,
    description: "Enter your active phone number.",
  },
];

export function isItemEnabled(item: NonNullable<ApplicationFormGroup["items"]>[number]): boolean {
  return item.isEnabled !== false;
}

export function sortItemsByOrder(items: NonNullable<ApplicationFormGroup["items"]>): NonNullable<ApplicationFormGroup["items"]> {
  return [...items].sort((a, b) => (a.order || 0) - (b.order || 0));
}

export function mergeBasicInfoIntoFirstGroup(schema: ApplicationFormGroup[]): ApplicationFormGroup[] {
  const sorted = [...schema]
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((group) => ({
      ...group,
      items: sortItemsByOrder((group.items || []).filter(isItemEnabled)),
    }));

  if (sorted.length === 0) {
    return [
      {
        id: "application-form-1",
        title: "Application Form 1",
        description: "Provide your basic contact information.",
        order: 0,
        items: [...BASIC_INFO_ITEMS],
      },
    ];
  }

  return sorted.map((group, index) => {
    if (index !== 0) return group;

    const existingItems = sortItemsByOrder((group.items || []).filter(isItemEnabled));
    const existingByKey = new Map(
      existingItems
        .map((item) => [normalizeFieldKey(item.fieldKey || item.label || ""), item] as const)
        .filter(([key]) => Boolean(key)),
    );

    const basicKeys = new Set(
      BASIC_INFO_ITEMS.map((item) => normalizeFieldKey(item.fieldKey || item.label || "")).filter(Boolean),
    );

    const basicItems = BASIC_INFO_ITEMS.map((item) => {
      const key = normalizeFieldKey(item.fieldKey || item.label || "");
      const existing = key ? existingByKey.get(key) : undefined;

      if (!existing) return item;

      return {
        ...existing,
        ...item,
        id: existing.id,
        isEnabled: true,
      };
    });

    const restItems = existingItems.filter((item) => {
      const key = normalizeFieldKey(item.fieldKey || item.label || "");
      return key ? !basicKeys.has(key) : true;
    });

    return {
      ...group,
      items: [...basicItems, ...restItems],
    };
  });
}
