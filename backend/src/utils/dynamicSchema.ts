import { z, ZodTypeAny } from 'zod';

export type FieldType = 'text' | 'email' | 'number' | 'boolean' | 'date' | 'select';

export interface EntityField {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
}

export const entityFieldSchema = z.object({
  key: z
    .string()
    .min(1)
    .max(50)
    .regex(/^[a-z][a-z0-9_]*$/, 'Use apenas letras minúsculas, números e _'),
  label: z.string().min(1).max(80),
  type: z.enum(['text', 'email', 'number', 'boolean', 'date', 'select']),
  required: z.boolean().optional().default(false),
  options: z.array(z.string().min(1)).optional(),
});

export function buildRecordValidator(
  fields: EntityField[],
  partial = false,
): z.ZodObject<Record<string, ZodTypeAny>> {
  const shape: Record<string, ZodTypeAny> = {};

  for (const field of fields) {
    let validator: ZodTypeAny;

    switch (field.type) {
      case 'email':
        validator = z.string().email(`Campo "${field.label}" deve ser um e-mail válido`);
        break;
      case 'number':
        validator = z.number({ invalid_type_error: `Campo "${field.label}" deve ser numérico` });
        break;
      case 'boolean':
        validator = z.boolean({ invalid_type_error: `Campo "${field.label}" deve ser verdadeiro/falso` });
        break;
      case 'date':
        validator = z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}/, `Campo "${field.label}" deve estar no formato YYYY-MM-DD`);
        break;
      case 'select':
        if (field.options && field.options.length > 0) {
          validator = z.enum(field.options as [string, ...string[]]);
        } else {
          validator = z.string().min(1);
        }
        break;
      default:
        validator = z.string().min(1, `Campo "${field.label}" não pode ser vazio`);
    }

    shape[field.key] = partial || !field.required ? validator.optional() : validator;
  }

  return z.object(shape).strict();
}
