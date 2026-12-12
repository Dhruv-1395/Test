import { useCallback, useState, type BaseSyntheticEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import {
  useForm,
  type DefaultValues,
  type FieldValues,
  type Path,
  type Resolver,
  type UseFormProps,
  type UseFormReturn,
} from 'react-hook-form';
import type * as z4 from 'zod/v4/core';

export interface ParsedServerError {
  message: string;
  fieldErrors: Record<string, string>;
}

interface RawValidationProblem {
  title?: string;
  detail?: string;
  message?: string;
  errors?:
    | Record<string, string | string[]>
    | Array<{ field?: string; path?: string; message?: string }>;
  fieldErrors?: Record<string, string | string[]>;
}

function collectErrorMap(
  source: Record<string, string | string[]> | undefined,
  target: Record<string, string>,
) {
  if (!source || typeof source !== 'object') {
    return;
  }
  for (const [key, value] of Object.entries(source)) {
    if (Array.isArray(value) && value.length > 0) {
      target[key] = String(value[0]);
    } else if (typeof value === 'string' && value.trim()) {
      target[key] = value;
    }
  }
}

export function parseServerError(error: unknown): ParsedServerError {
  const fieldErrors: Record<string, string> = {};

  if (axios.isAxiosError<RawValidationProblem>(error)) {
    const data = error.response?.data;

    if (data && typeof data === 'object') {
      if (Array.isArray(data.errors)) {
        for (const item of data.errors) {
          const key = item.field ?? item.path;
          if (key && item.message && !fieldErrors[key]) {
            fieldErrors[key] = item.message;
          }
        }
      } else {
        collectErrorMap(data.errors, fieldErrors);
      }

      collectErrorMap(data.fieldErrors, fieldErrors);

      const message =
        data.detail ||
        data.message ||
        data.title ||
        error.message ||
        'Request failed. Please review your input and try again.';

      return { message, fieldErrors };
    }

    return {
      message: error.message || 'Network error. Please try again.',
      fieldErrors,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message || 'An unexpected error occurred.',
      fieldErrors,
    };
  }

  return {
    message: 'An unexpected error occurred. Please try again.',
    fieldErrors,
  };
}

function toCamelCaseKey(key: string): string {
  if (!key) {
    return key;
  }
  return key
    .split('.')
    .map((segment) =>
      segment ? segment.charAt(0).toLowerCase() + segment.slice(1) : segment,
    )
    .join('.');
}

export interface UseAppFormOptions<TFieldValues extends FieldValues> {
  schema?: z4.$ZodType<TFieldValues, TFieldValues>;
  defaultValues: DefaultValues<TFieldValues>;
  mode?: UseFormProps<TFieldValues>['mode'];
  fieldMap?: Record<string, Path<TFieldValues>>;
}

export interface UseAppFormReturn<TFieldValues extends FieldValues>
  extends UseFormReturn<TFieldValues> {
  serverError: string | null;
  clearServerError: () => void;
  applyServerError: (error: unknown) => void;
  submitWithHandling: (
    onValid: (values: TFieldValues) => Promise<void> | void,
  ) => (event?: BaseSyntheticEvent) => Promise<void>;
  resetForm: (values?: DefaultValues<TFieldValues>) => void;
}

export function useAppForm<TFieldValues extends FieldValues>({
  schema,
  defaultValues,
  mode = 'onSubmit',
  fieldMap,
}: UseAppFormOptions<TFieldValues>): UseAppFormReturn<TFieldValues> {
  const [serverError, setServerError] = useState<string | null>(null);

  const resolver = schema
    ? (zodResolver(schema) as unknown as Resolver<TFieldValues>)
    : undefined;

  const form = useForm<TFieldValues>({
    defaultValues,
    mode,
    resolver,
  });

  const { getValues, handleSubmit, reset, setError, formState } = form;
  // Ensure callers of useAppForm always subscribe to errors & submission state
  void formState.errors;
  void formState.isSubmitting;

  const clearServerError = useCallback(() => {
    setServerError(null);
  }, []);

  const applyServerError = useCallback(
    (error: unknown) => {
      const parsed = parseServerError(error);
      const knownKeys = Object.keys(getValues());
      const unmappedMessages: string[] = [];

      for (const [rawKey, message] of Object.entries(parsed.fieldErrors)) {
        const mappedKey = fieldMap?.[rawKey];
        if (mappedKey) {
          setError(mappedKey, { type: 'server', message });
          continue;
        }

        const camelKey = toCamelCaseKey(rawKey);
        const matchedKnown = knownKeys.find(
          (known) => known.toLowerCase() === camelKey.toLowerCase(),
        );

        if (matchedKnown) {
          setError(matchedKnown as Path<TFieldValues>, {
            type: 'server',
            message,
          });
        } else if (rawKey && camelKey) {
          // Support nested field paths like items.0.quantity when present
          const rootSegment = camelKey.split('.')[0]?.replace(/\[\d+\]$/, '');
          if (
            rootSegment &&
            knownKeys.some(
              (known) => known.toLowerCase() === rootSegment.toLowerCase(),
            )
          ) {
            setError(camelKey as Path<TFieldValues>, {
              type: 'server',
              message,
            });
          } else {
            unmappedMessages.push(`${rawKey}: ${message}`);
          }
        } else {
          unmappedMessages.push(message);
        }
      }

      if (unmappedMessages.length > 0) {
        setServerError(unmappedMessages.join(' '));
      } else {
        setServerError(parsed.message);
      }
    },
    [fieldMap, getValues, setError],
  );

  const submitWithHandling = useCallback(
    (onValid: (values: TFieldValues) => Promise<void> | void) =>
      handleSubmit(async (values) => {
        setServerError(null);
        try {
          await onValid(values);
        } catch (error) {
          applyServerError(error);
        }
      }),
    [applyServerError, handleSubmit],
  );

  const resetForm = useCallback(
    (values?: DefaultValues<TFieldValues>) => {
      setServerError(null);
      reset(values ?? defaultValues);
    },
    [defaultValues, reset],
  );

  return {
    ...form,
    serverError,
    clearServerError,
    applyServerError,
    submitWithHandling,
    resetForm,
  };
}
