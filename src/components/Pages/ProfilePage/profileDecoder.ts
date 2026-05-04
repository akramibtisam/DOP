/**
 * profileDecoder.ts
 * DOP Principle 4: Separate Data Schema from Data Representation
 *
 * Centralises all API response validation for Profile data at the service
 * boundary. Previously, the ProfilePage component accessed API response
 * fields directly without validation, causing the runtime TypeError:
 * "Cannot read properties of undefined (reading 'data')" when the API
 * returned an unexpected shape.
 *
 * Change log entry: CL-09
 * Principle: P4 — Separate Data Schema from Data Representation
 *            (Sharvit, 2022, Chapter 5)
 *
 * Implementation uses the decoders library (v1.25.1) already present
 * in the Conduit package.json dependencies.
 */

import { guard, object, string, boolean, nullable } from 'decoders';

/**
 * Schema definition for the Profile object returned by the Conduit API.
 * Defined once, used at every API call site that returns a Profile.
 * This is the "separate schema" — it lives independently of the data
 * representation (the Profile TypeScript interface in types/profile.ts).
 */
export const profileDecoder = guard(
  object({
    username:  string,
    bio:       nullable(string),
    image:     nullable(string),
    following: boolean,
  })
);

/**
 * Validates a raw API response and returns a typed Profile or throws.
 * Applied at the service boundary — before data enters the Redux store.
 *
 * Usage:
 *   const profile = decodeProfile(response.data.profile);
 *   store.dispatch(loadProfile(profile));
 */
export function decodeProfile(raw: unknown): {
  username: string;
  bio: string | null;
  image: string | null;
  following: boolean;
} {
  return profileDecoder(raw);
}