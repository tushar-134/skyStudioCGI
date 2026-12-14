export interface ContactFormData {
  name: string;
  email: string;
  company?: string;
  projectType: string;
  projectBrief: string;
  timing?: string;
  budgetRange?: string;
  website?: string;
}
export type ValidationResult =
  { valid: true; data: ContactFormData } | { valid: false; errors: Record<string, string> };
const limits: Record<string, number> = {
  name: 100,
  email: 254,
  company: 120,
  projectType: 80,
  projectBrief: 4000,
  timing: 200,
  budgetRange: 100,
  website: 200,
};
const allowedProjectTypes = new Set(['Exterior CGI', 'Interior CGI', 'Other / not sure']);
export function validateContactForm(value: unknown): ValidationResult {
  const errors: Record<string, string> = {};
  if (!value || typeof value !== 'object' || Array.isArray(value))
    return { valid: false, errors: { form: 'Please submit a valid enquiry.' } };
  const raw = value as Record<string, unknown>;
  const data: Record<string, string> = {};
  for (const [key, limit] of Object.entries(limits)) {
    const entry = raw[key];
    if (entry === undefined || entry === null) {
      data[key] = '';
      continue;
    }
    if (typeof entry !== 'string') {
      errors[key] = 'This field must be text.';
      continue;
    }
    if (entry.length > limit) errors[key] = `This field must be ${limit} characters or fewer.`;
    data[key] = entry.trim();
    if (/\r|\n/.test(data[key]) && ['email', 'name', 'company', 'projectType'].includes(key))
      errors[key] = 'Line breaks are not allowed in this field.';
  }
  for (const field of ['name', 'email', 'projectType', 'projectBrief'])
    if (!data[field]) errors[field] = 'This field is required.';
  if (data.email && !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(data.email))
    errors.email = 'Enter a valid email address.';
  if (data.projectType && !allowedProjectTypes.has(data.projectType))
    errors.projectType = 'Choose one of the listed project types.';
  return Object.keys(errors).length
    ? { valid: false, errors }
    : { valid: true, data: data as unknown as ContactFormData };
}
