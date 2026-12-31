import * as XLSX from 'xlsx';
import { AttendanceStatus } from '../types';

const HEADER_KEYWORDS = [
    'employee', 'emp', 'staff', 'name', 'department', 'dept', 'issue', 'symptom',
    'category', 'title', 'template', 'description', 'date', 'status', 'intime',
    'outtime', 'checkin', 'checkout', 'priority', 'email', 'id'
];

const readFileAsUint8Array = (file: File): Promise<Uint8Array> => {
    if (typeof file.arrayBuffer === 'function') {
        return file.arrayBuffer().then(buf => new Uint8Array(buf));
    }
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(file);
    });
};

/**
 * Parses an uploaded .xlsx, .xls, or .csv file into an array of row objects.
 * Automatically detects the real header row (skipping banner/title/blank rows).
 */
export const parseSpreadsheetFile = async (file: File): Promise<Record<string, any>[]> => {
    const data = await readFileAsUint8Array(file);
    const workbook = XLSX.read(data, { type: 'array', cellDates: true, raw: false });
    // Pick first non-empty sheet
    let sheet: XLSX.WorkSheet | null = null;
    for (const sheetName of workbook.SheetNames) {
        const candidate = workbook.Sheets[sheetName];
        if (candidate && candidate['!ref']) {
            sheet = candidate;
            break;
        }
    }
    if (!sheet) return [];

    const matrix = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1, defval: '', blankrows: false });
    if (!matrix || matrix.length === 0) return [];

    // Find best header row within the first 15 rows
    let headerIdx = 0;
    let bestScore = -1;
    const scanLimit = Math.min(matrix.length, 15);
    for (let i = 0; i < scanLimit; i++) {
        const row = matrix[i] || [];
        const nonEmpty = row.map(c => String(c ?? '').trim()).filter(Boolean);
        if (nonEmpty.length === 0) continue;

        let score = 0;
        for (const cell of nonEmpty) {
            const norm = normalizeKey(cell);
            if (HEADER_KEYWORDS.some(kw => norm === kw || norm.includes(kw))) {
                score += 10;
            }
            if (/^\d{1,2}$/.test(cell)) score += 1; // matrix day columns
        }
        // Slight preference for rows with more columns if tied
        score += nonEmpty.length * 0.1;

        if (score > bestScore) {
            bestScore = score;
            headerIdx = i;
        }
    }

    const rawHeaders = (matrix[headerIdx] || []).map((h, idx) => {
        const cleaned = String(h ?? '').replace(/^\uFEFF/, '').trim();
        return cleaned || `Column_${idx + 1}`;
    });

    const records: Record<string, any>[] = [];
    for (let r = headerIdx + 1; r < matrix.length; r++) {
        const row = matrix[r] || [];
        const hasAnyValue = row.some(cell => String(cell ?? '').trim() !== '');
        if (!hasAnyValue) continue;
        const obj: Record<string, any> = {};
        rawHeaders.forEach((header, cIdx) => {
            obj[header] = row[cIdx] ?? '';
        });
        records.push(obj);
    }

    return records;
};

export const getDetectedHeaders = (rows: Record<string, any>[]): string[] => {
    if (!rows || rows.length === 0) return [];
    return Object.keys(rows[0]).filter(Boolean);
};

/**
 * Downloads a sample .xlsx template file with the given rows.
 */
export const downloadSampleWorkbook = (filename: string, sheetName: string, rows: Record<string, any>[]) => {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, filename);
};

const normalizeKey = (key: string): string =>
    key.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Finds the first matching column value in a row object using flexible header matching.
 */
export const getCellValue = (row: Record<string, any>, candidateKeys: string[]): string => {
    const normalizedCandidates = candidateKeys.map(normalizeKey);
    for (const [rawKey, rawVal] of Object.entries(row)) {
        if (normalizedCandidates.includes(normalizeKey(rawKey))) {
            if (rawVal instanceof Date) {
                return formatLocalDate(rawVal);
            }
            return String(rawVal ?? '').trim();
        }
    }
    return '';
};

export const formatLocalDate = (d: Date): string => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

/**
 * Parses a date cell (Date object, Excel serial number, YYYY-MM-DD, or DD-MM-YYYY / DD/MM/YYYY) to YYYY-MM-DD.
 */
export const parseExcelDate = (val: any): string => {
    if (!val && val !== 0) return '';
    if (val instanceof Date && !Number.isNaN(val.getTime())) {
        return formatLocalDate(val);
    }
    if (typeof val === 'number' && val > 20000) {
        const parsed = XLSX.SSF.parse_date_code(val);
        if (parsed) {
            return `${parsed.y}-${String(parsed.m).padStart(2, '0')}-${String(parsed.d).padStart(2, '0')}`;
        }
    }

    const str = String(val).trim();
    if (!str) return '';

    // YYYY-MM-DD
    const isoMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (isoMatch) {
        return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
    }

    // DD-MM-YYYY or DD/MM/YYYY
    const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
    if (dmyMatch) {
        const year = dmyMatch[3].length === 2 ? `20${dmyMatch[3]}` : dmyMatch[3];
        return `${year}-${dmyMatch[2].padStart(2, '0')}-${dmyMatch[1].padStart(2, '0')}`;
    }

    const fallback = new Date(str);
    if (!Number.isNaN(fallback.getTime())) {
        return formatLocalDate(fallback);
    }
    return '';
};

/**
 * Combines a YYYY-MM-DD date string and a time value (string, Date, or Excel fractional day) into an ISO timestamp.
 */
export const combineDateAndTimeISO = (dateStr: string, timeVal: any, fallbackTime = '09:30'): string => {
    let hh = fallbackTime.split(':')[0];
    let mm = fallbackTime.split(':')[1] || '00';

    if (timeVal instanceof Date && !Number.isNaN(timeVal.getTime())) {
        hh = String(timeVal.getHours()).padStart(2, '0');
        mm = String(timeVal.getMinutes()).padStart(2, '0');
    } else if (typeof timeVal === 'number' && timeVal >= 0 && timeVal < 1) {
        const totalMinutes = Math.round(timeVal * 24 * 60);
        hh = String(Math.floor(totalMinutes / 60) % 24).padStart(2, '0');
        mm = String(totalMinutes % 60).padStart(2, '0');
    } else if (timeVal) {
        const str = String(timeVal).trim();
        const ampm = str.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);
        if (ampm) {
            let hNum = parseInt(ampm[1], 10);
            const mNum = parseInt(ampm[2], 10);
            const meridiem = ampm[3]?.toUpperCase();
            if (meridiem === 'PM' && hNum < 12) hNum += 12;
            if (meridiem === 'AM' && hNum === 12) hNum = 0;
            hh = String(hNum).padStart(2, '0');
            mm = String(mNum).padStart(2, '0');
        }
    }

    const d = new Date(`${dateStr}T${hh}:${mm}:00`);
    return Number.isNaN(d.getTime()) ? new Date(`${dateStr}T09:30:00`).toISOString() : d.toISOString();
};

/**
 * Normalizes status strings or short codes (P, L, A, OL, H) into AttendanceStatus.
 */
export const normalizeAttendanceStatus = (raw: any): AttendanceStatus | null => {
    const clean = String(raw ?? '').trim().toLowerCase();
    if (!clean || clean === '-' || clean === '--') return null;

    if (clean === 'p' || clean === 'present' || clean === '1' || clean === 'full') return AttendanceStatus.PRESENT;
    if (clean === 'l' || clean === 'late') return AttendanceStatus.LATE;
    if (clean === 'a' || clean === 'absent' || clean === '0') return AttendanceStatus.ABSENT;
    if (clean === 'ol' || clean === 'on leave' || clean === 'leave' || clean === 'sl' || clean === 'cl' || clean === 'el') {
        return AttendanceStatus.ON_LEAVE;
    }
    if (clean === 'h' || clean === 'holiday' || clean === 'wo' || clean === 'week off' || clean === 'weekoff') {
        return AttendanceStatus.HOLIDAY;
    }
    return null;
};
