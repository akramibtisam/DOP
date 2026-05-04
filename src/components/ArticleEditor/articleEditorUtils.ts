/**
 * articleEditorUtils.ts
 * DOP Principle 1: Separate Code from Data
 * DOP Principle 2: Represent Data with Generic Structures
 *
 * Extracted from ArticleEditor.tsx:
 *   - Plain interface for form data (P2)
 *   - Pure validation function (P1)
 *   - Pure payload builder (P1)
 *
 * Change log entries: CL-04, CL-05, CL-06
 * Principles: P1 (Sharvit, 2022, Chapter 2), P2 (Sharvit, 2022, Chapter 3)
 */

import { GenericErrors } from '../../types/error';

/**
 * P2: Plain data interface — replaces implicit class-style object assembly.
 * All article form data represented as a plain TypeScript interface with
 * no methods, no getters, no class inheritance.
 */
export interface ArticleFormData {
  readonly title: string;
  readonly description: string;
  readonly body: string;
  readonly tagList: readonly string[];
  readonly tag: string;
}

/**
 * P1: Pure validation function.
 * Previously this logic was scattered across the component and the slice.
 * Now it is a pure function: same input always produces same output,
 * no side effects, independently testable.
 */
export function validateArticleForm(form: ArticleFormData): GenericErrors {
  const errors: GenericErrors = {};
  if (!form.title.trim()) errors['title'] = ['Title cannot be blank'];
  if (!form.description.trim()) errors['description'] = ['Description cannot be blank'];
  if (!form.body.trim()) errors['body'] = ['Body cannot be blank'];
  return errors;
}

/**
 * P1: Pure payload builder.
 * Constructs the API-ready article object from form data.
 * No dispatch, no store access — just data transformation.
 */
export function buildArticlePayload(form: ArticleFormData): {
  title: string;
  description: string;
  body: string;
  tagList: string[];
} {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    body: form.body.trim(),
    tagList: [...form.tagList],
  };
}

/**
 * P1: Pure tag normaliser.
 * Ensures the tag input is trimmed and lower-cased before dispatch.
 */
export function normaliseTag(raw: string): string {
  return raw.trim().toLowerCase();
}
