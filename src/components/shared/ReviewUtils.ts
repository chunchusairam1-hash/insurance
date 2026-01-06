/* eslint-disable no-console */
import { sanitizeHtml } from '../../utils/security';

export const yesNo = (val?: any): string => {
    if (val === true || val === "yes" || val === "true" || val === 1) return "Yes";
    if (val === false || val === "no" || val === "false" || val === 0 || val === "" || val === null || val === undefined) return "No";
    return "—";
};

export const formatPhoneNumber = (phone: string): string => {
    if (!phone || typeof phone !== 'string') return "";

    try {
        const cleaned = sanitizeHtml(phone).replace(/\D/g, "");
        if (cleaned.length === 0) return "";
        if (cleaned.length <= 3) return cleaned;
        if (cleaned.length <= 6) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`;
        return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
    } catch (error) {
        console.error('Phone formatting error:', error);
        return "";
    }
};

export const formatFEIN = (val: string): string => {
    if (!val || typeof val !== 'string') return "";

    try {
        const digits = sanitizeHtml(val).replace(/\D/g, "").slice(0, 9);
        if (digits.length <= 2) return digits;
        return `${digits.slice(0, 2)}-${digits.slice(2)}`;
    } catch (error) {
        console.error('FEIN formatting error:', error);
        return "";
    }
};

export const formatZip = (value: string): string => {
    if (!value || typeof value !== 'string') return "";

    try {
        const digits = sanitizeHtml(value).replace(/\D/g, '');
        if (digits.length <= 5) return digits;
        return `${digits.slice(0, 5)}-${digits.slice(5, 9)}`;
    } catch (error) {
        console.error('ZIP formatting error:', error);
        return "";
    }
};

export const formatYear = (value: string): string => {
    if (!value || typeof value !== 'string') return "";

    try {
        return sanitizeHtml(value).replace(/\D/g, '').slice(0, 4);
    } catch (error) {
        console.error('Year formatting error:', error);
        return "";
    }
};

export const formatBirthDate = (value: string): string => {
    if (!value || typeof value !== 'string') return "";

    try {
        let cleaned = sanitizeHtml(value).replace(/[^0-9/]/g, '');
        if (cleaned.length >= 2 && !cleaned.includes('/')) {
            cleaned = cleaned.slice(0, 2) + '/' + cleaned.slice(2);
        }
        if (cleaned.length >= 5 && cleaned.split('/').length === 2) {
            const parts = cleaned.split('/');
            cleaned = parts[0] + '/' + parts[1].slice(0, 2) + '/' + parts[1].slice(2);
        }
        return cleaned.slice(0, 10);
    } catch (error) {
        console.error('Birth date formatting error:', error);
        return "";
    }
};

export const formatDate = (value: string): string => {
    if (!value || typeof value !== 'string') return "";

    try {
        const cleaned = sanitizeHtml(value).replace(/\D/g, '');
        if (cleaned.length <= 2) return cleaned;
        if (cleaned.length <= 4) return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
        return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
    } catch (error) {
        console.error('Date formatting error:', error);
        return "";
    }
};

export const formatVIN = (value: string): string => {
    if (!value || typeof value !== 'string') return "";

    try {
        return sanitizeHtml(value).replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 17);
    } catch (error) {
        console.error('VIN formatting error:', error);
        return "";
    }
};

export const formatNumberWithCommas = (val: string | number): string => {
    if (val === null || val === undefined || val === "") return "";

    try {
        const sanitizedVal = typeof val === 'string' ? sanitizeHtml(val) : String(val);
        const digits = sanitizedVal.replace(/\D/g, "");
        if (!digits) return "";
        return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    } catch (error) {
        console.error('Number formatting error:', error);
        return "";
    }
};

export const formatCurrency = (val: string | number): string => {
    if (val === null || val === undefined || val === "") return "—";

    try {
        const sanitizedVal = typeof val === 'string' ? sanitizeHtml(val) : val;
        const numericValue = typeof sanitizedVal === "string" ? parseFloat(sanitizedVal.replace(/[$,]/g, "")) : sanitizedVal;
        if (isNaN(numericValue)) return String(val);
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0,
        }).format(numericValue);
    } catch (error) {
        console.error('Currency formatting error:', error);
        return "—";
    }
};

export const parseNumber = (value: string): number => {
    if (!value || typeof value !== 'string') return 0;

    try {
        const sanitizedValue = sanitizeHtml(value);
        const num = parseFloat(sanitizedValue.replace(/[^\d.]/g, ""));
        return isNaN(num) ? 0 : num;
    } catch (error) {
        console.error('Number parsing error:', error);
        return 0;
    }
};

export const parseDeductible = (value: string): number => {
    const num = parseNumber(value);
    return num > 0 ? num : 1;
};

export const parseYear = (year: string): number => {
    if (!year || typeof year !== 'string') return new Date().getFullYear();

    try {
        const sanitizedYear = sanitizeHtml(year);
        const num = parseInt(sanitizedYear, 10);
        return isNaN(num) ? new Date().getFullYear() : num;
    } catch (error) {
        console.error('Year parsing error:', error);
        return new Date().getFullYear();
    }
};

export const parseYearsInBusiness = (years: string): number => {
    const num = parseNumber(years);
    return Math.min(num, 200);
};

export const formatToISODate = (dateStr: string, ensureFuture = false): string => {
    if (!dateStr) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    }

    let formattedDate;
    // Handle DD/MM/YYYY format
    const parts = dateStr.split('/');
    if (parts.length === 3) {
        formattedDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    } else {
        formattedDate = dateStr;
    }

    if (ensureFuture) {
        const inputDate = new Date(formattedDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (inputDate <= today || isNaN(inputDate.getTime())) {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            return tomorrow.toISOString().split('T')[0];
        }
    }

    return formattedDate;
};
