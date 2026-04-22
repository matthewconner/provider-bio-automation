import { readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { FormMappingConfig, IntakeMode } from "../types/provider";

export interface FormRoute {
  formId: string;
  intakeMode: IntakeMode;
}

const newProviderFormId = process.env.JOTFORM_NEW_PROVIDER_FORM_ID ?? "new_provider_form_id";
const bioUpdateFormId = process.env.JOTFORM_BIO_UPDATE_FORM_ID ?? "bio_update_form_id";

const forms: FormRoute[] = [
  { formId: newProviderFormId, intakeMode: "new_provider" },
  { formId: bioUpdateFormId, intakeMode: "bio_update" }
];

const mappingPathByMode: Record<IntakeMode, string> = {
  new_provider: join(process.cwd(), "config/forms/new_provider.mapping.json"),
  bio_update: join(process.cwd(), "config/forms/bio_update.mapping.json")
};

export function resolveIntakeMode(formId: string): IntakeMode {
  const match = forms.find((f) => f.formId === formId);
  if (!match) throw new Error(`Unsupported form_id ${formId}`);
  return match.intakeMode;
}

export function listConfiguredForms(): FormRoute[] {
  return forms;
}

export function loadFormMapping(mode: IntakeMode): FormMappingConfig {
  return JSON.parse(readFileSync(mappingPathByMode[mode], "utf-8")) as FormMappingConfig;
}

export function updateFormMapping(mode: IntakeMode, next: FormMappingConfig): void {
  writeFileSync(mappingPathByMode[mode], JSON.stringify(next, null, 2));
}
