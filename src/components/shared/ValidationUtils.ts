/**
 * Shared Validation Utilities
 * 
 * This module provides reusable validators to reduce cognitive complexity
 * across form validation functions throughout the application.
 */

/* ─────────────────────────────────────────────────────────
   Types
   ───────────────────────────────────────────────────────── */
export type ValidationResult =
    | { isValid: true }
    | { isValid: false; error: string };

export type DateValidationOptions = {
    allowFuture?: boolean;
    allowPast?: boolean;
    maxDaysInPast?: number;
    maxDaysInFuture?: number;
};

/* ─────────────────────────────────────────────────────────
   Constants
   ───────────────────────────────────────────────────────── */
export const DATE_REGEX = /^\d{2}\/\d{2}\/\d{4}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_10_DIGIT_REGEX = /^\d{10}$/;
export const ZIP_CODE_REGEX = /^\d{5}(-\d{4})?$/;
export const LETTERS_ONLY_REGEX = /^[a-zA-Z\s'-]+$/;
export const LETTERS_SPACES_REGEX = /^[a-zA-Z\s]+$/;

/* ─────────────────────────────────────────────────────────
   Date Validation Helpers
   ───────────────────────────────────────────────────────── */
export const parseDateParts = (dateStr: string): { day: number; month: number; year: number } => {
    const [day, month, year] = dateStr.split('/').map(Number);
    return { day, month, year };
};

export const isValidDateParts = (day: number, month: number, year: number): boolean => {
    const date = new Date(year, month - 1, day);
    return date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year;
};

export const isValidDateRange = (day: number, month: number, year: number): boolean => {
    return day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 1900 && year <= 2100;
};

/**
 * Validates a date string in DD/MM/YYYY format
 */
export const validateDateFormat = (
    dateStr: string,
    options: DateValidationOptions = { /* Empty block */ }
): ValidationResult => {
    const { allowFuture = true, allowPast = true, maxDaysInPast, maxDaysInFuture } = options;

    if (!DATE_REGEX.test(dateStr)) {
        return { isValid: false, error: "Please enter date in DD/MM/YYYY format" };
    }

    const { day, month, year } = parseDateParts(dateStr);

    if (!isValidDateRange(day, month, year)) {
        return { isValid: false, error: "Please enter a valid date" };
    }

    if (!isValidDateParts(day, month, year)) {
        return { isValid: false, error: "Please enter a valid date" };
    }

    const date = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!allowPast && date < today) {
        return { isValid: false, error: "Date cannot be in the past" };
    }

    if (!allowFuture && date > today) {
        return { isValid: false, error: "Date cannot be in the future" };
    }

    if (maxDaysInPast !== undefined) {
        const maxPastDate = new Date(today.getTime() - maxDaysInPast * 24 * 60 * 60 * 1000);
        if (date < maxPastDate) {
            return { isValid: false, error: `Date cannot be more than ${maxDaysInPast} days in the past` };
        }
    }

    if (maxDaysInFuture !== undefined) {
        const maxFutureDate = new Date(today.getTime() + maxDaysInFuture * 24 * 60 * 60 * 1000);
        if (date > maxFutureDate) {
            return { isValid: false, error: `Date cannot be more than ${maxDaysInFuture} days in the future` };
        }
    }

    return { isValid: true };
};

/* ─────────────────────────────────────────────────────────
   String Validators
   ───────────────────────────────────────────────────────── */

/**
 * Validates a required field is not empty
 */
export const validateRequired = (value: string, fieldName: string): string | undefined => {
    if (!value.trim()) {
        return `${fieldName} is required`;
    }
    return undefined;
};

/**
 * Validates minimum length of a string
 */
export const validateMinLength = (
    value: string,
    minLength: number,
    fieldName: string
): string | undefined => {
    const trimmed = value.trim();
    if (trimmed && trimmed.length < minLength) {
        return `${fieldName} must be at least ${minLength} characters`;
    }
    return undefined;
};

/**
 * Validates maximum length of a string
 */
export const validateMaxLength = (
    value: string,
    maxLength: number,
    fieldName: string
): string | undefined => {
    if (value.length > maxLength) {
        return `${fieldName} cannot exceed ${maxLength} characters`;
    }
    return undefined;
};

/**
 * Validates a string contains only letters (and optionally spaces, hyphens, apostrophes)
 */
export const validateLettersOnly = (
    value: string,
    fieldName: string,
    allowSpaces = true
): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed) return undefined;

    const regex = allowSpaces ? LETTERS_ONLY_REGEX : /^[a-zA-Z'-]+$/;
    if (!regex.test(trimmed)) {
        return `${fieldName} should only contain letters${allowSpaces ? ", spaces, hyphens and apostrophes" : ""}`;
    }
    return undefined;
};

/* ─────────────────────────────────────────────────────────
   Email & Phone Validators
   ───────────────────────────────────────────────────────── */

/**
 * Validates an email address
 */
export const validateEmail = (value: string): string | undefined => {
    if (!value.trim()) {
        return "Email is required";
    }
    if (!EMAIL_REGEX.test(value)) {
        return "Please enter a valid email address";
    }
    return undefined;
};

/**
 * Validates a phone number (10 digits)
 */
export const validatePhone = (value: string): string | undefined => {
    if (!value.trim()) {
        return "Phone number is required";
    }
    const digits = value.replace(/\D/g, '');
    if (digits.length !== 10) {
        return "Phone number must be 10 digits";
    }
    if (digits[0] === '0' || digits[0] === '1') {
        return "Phone number cannot start with 0 or 1";
    }
    return undefined;
};

/**
 * Validates a ZIP code
 */
export const validateZipCode = (value: string): string | undefined => {
    if (!value.trim()) {
        return "ZIP code is required";
    }
    if (!ZIP_CODE_REGEX.test(value.trim())) {
        return "Please enter a valid ZIP code (12345 or 12345-6789)";
    }
    return undefined;
};

/* ─────────────────────────────────────────────────────────
   Numeric Validators
   ───────────────────────────────────────────────────────── */

/**
 * Validates a numeric value within a range
 */
export const validateNumericRange = (
    value: string,
    fieldName: string,
    min = 0,
    max = Number.MAX_SAFE_INTEGER
): string | undefined => {
    if (!value.trim()) {
        return `${fieldName} is required`;
    }

    const num = Number(value.replace(/[,$]/g, ''));
    if (isNaN(num)) {
        return `Please enter a valid ${fieldName.toLowerCase()}`;
    }

    if (num < min || num > max) {
        return `${fieldName} must be between ${min} and ${max}`;
    }

    return undefined;
};

/**
 * Validates years in business
 */
export const validateYearsInBusiness = (value: string): string | undefined => {
    if (!value.trim()) {
        return "Years in business is required";
    }
    const years = Number(value);
    if (isNaN(years) || years < 0 || years > 200) {
        return "Please enter a valid number of years (0-200)";
    }
    return undefined;
};

/**
 * Validates annual revenue
 */
export const validateAnnualRevenue = (value: string): string | undefined => {
    if (!value.trim()) {
        return "Annual revenue is required";
    }
    const revenue = Number(value.replace(/[,$]/g, ''));
    if (isNaN(revenue) || revenue < 0) {
        return "Please enter a valid revenue amount";
    }
    return undefined;
};

/* ─────────────────────────────────────────────────────────
   Conditional Validators
   ───────────────────────────────────────────────────────── */

/**
 * Validates a field is required based on a condition
 */
export const validateConditionalRequired = (
    value: string,
    condition: boolean,
    fieldName: string,
    conditionDescription = "when applicable"
): string | undefined => {
    if (condition && !value.trim()) {
        return `${fieldName} is required ${conditionDescription}`;
    }
    return undefined;
};

/**
 * Validates an optional date field (only validates format if provided)
 */
export const validateOptionalDate = (
    value: string,
    options: DateValidationOptions = { /* Empty block */ }
): string | undefined => {
    if (!value.trim()) {
        return undefined;
    }
    const result = validateDateFormat(value, options);
    if (!result.isValid) {
        return (result as { isValid: false; error: string }).error;
    }
    return undefined;
};

/* ─────────────────────────────────────────────────────────
   Business Field Validators (Composite validators)
   ───────────────────────────────────────────────────────── */

/**
 * Validates a business name field
 */
export const validateBusinessName = (value: string): string | undefined => {
    if (!value.trim()) {
        return "Business name is required";
    }
    if (value.trim().length < 2) {
        return "Business name must be at least 2 characters";
    }
    return undefined;
};

/**
 * Validates a contact name field
 */
export const validateContactName = (value: string): string | undefined => {
    if (!value.trim()) {
        return "Contact name is required";
    }
    if (!LETTERS_SPACES_REGEX.test(value.trim())) {
        return "Contact name should only contain letters and spaces";
    }
    return undefined;
};

/**
 * Validates a carrier/insurer name field
 */
export const validateCarrierName = (
    value: string,
    isRequired = false
): string | undefined => {
    const trimmed = value.trim();

    if (isRequired && !trimmed) {
        return "Carrier name is required";
    }

    if (trimmed && trimmed.length < 2) {
        return "Carrier name must be at least 2 characters";
    }

    if (trimmed.length > 50) {
        return "Carrier name cannot exceed 50 characters";
    }

    return undefined;
};

/**
 * Validates a description/notes field
 */
export const validateDescription = (
    value: string,
    fieldName: string,
    options: {
        required?: boolean;
        minLength?: number;
        maxLength?: number
    } = { /* Empty block */ }
): string | undefined => {
    const { required = false, minLength = 0, maxLength = 1000 } = options;
    const trimmed = value.trim();

    if (required && !trimmed) {
        return `${fieldName} is required`;
    }

    if (trimmed && minLength > 0 && trimmed.length < minLength) {
        return `${fieldName} must be at least ${minLength} characters`;
    }

    if (value.length > maxLength) {
        return `${fieldName} cannot exceed ${maxLength} characters`;
    }

    return undefined;
};

/* ─────────────────────────────────────────────────────────
   Utility Functions
   ───────────────────────────────────────────────────────── */

/**
 * Combines multiple validation errors into a single errors object
 */
export const combineErrors = <T extends Record<string, string | undefined>>(
    ...errorObjects: Partial<T>[]
): Partial<T> => {
    const combined: Partial<T> = { /* Empty block */ };
    for (const errors of errorObjects) {
        for (const [key, value] of Object.entries(errors)) {
            if (value !== undefined) {
                (combined as Record<string, string>)[key] = value;
            }
        }
    }
    return combined;
};

/**
 * Checks if an errors object has any errors
 */
export const hasErrors = <T extends Record<string, string | undefined>>(
    errors: Partial<T>
): boolean => {
    return Object.values(errors).some(v => v !== undefined);
};

/**
 * Runs multiple validators on a single value, returning the first error
 */
export const runValidators = (
    value: string,
    ...validators: ((value: string) => string | undefined)[]
): string | undefined => {
    for (const validator of validators) {
        const error = validator(value);
        if (error) return error;
    }
    return undefined;
};
