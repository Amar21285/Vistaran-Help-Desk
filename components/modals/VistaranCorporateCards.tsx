import React from 'react';
import { User } from '../../types';

export type VhcsVariant = 'vhcs-wave' | 'vhcs-ribbon' | 'vhcs-classic' | 'vhcs-health';

interface VhcsCardProps {
    variant: VhcsVariant;
    user: User;
    empId: string;
    primaryColor: string;
    darkColor: string;
    accentColor?: string;
    companyName?: string;
    tagline?: string;
    customLogoUrl?: string;
    showQRCode?: boolean;
    showBarcode?: boolean;
    renderQR: (data: string, size: number, color: string) => React.ReactNode;
    renderBarcode: (value: string, color: string, width?: number, height?: number) => React.ReactNode;
}

/**
 * Vector emblem inspired by the uploaded Vistaran Health Care Services Pvt Ltd. logo
 * (blue/teal/green figure-V mark + crisp wordmark).
 */
export const VistaranBrandLogo: React.FC<{
    customLogoUrl?: string;
    darkText?: boolean;
    companySub?: string;
    compact?: boolean;
}> = ({ customLogoUrl, darkText = true, companySub = 'Health Care Services Pvt Ltd.', compact = false }) => {
    const logoSrc = customLogoUrl || '/vistaran-logo.png';

    return (
        <div className="flex flex-col items-center justify-center">
            <div className={!darkText ? 'bg-white px-2.5 py-1 rounded-md shadow-sm' : ''}>
                <img
                    src={logoSrc}
                    alt="Vistaran Logo"
                    crossOrigin="anonymous"
                    className={`${compact ? 'h-8' : 'h-10'} w-auto object-contain ${darkText ? 'mix-blend-multiply' : ''}`}
                />
            </div>
            <span
                className={`text-[7.5px] font-bold tracking-tight mt-0.5 text-center ${
                    darkText ? 'text-[#0B2D5C]' : 'text-sky-100'
                }`}
            >
                {companySub}
            </span>
        </div>
    );
};

export const VhcsFrontCard: React.FC<VhcsCardProps> = ({
    variant,
    user,
    empId,
    primaryColor,
    darkColor,
    companyName = 'Vistaran Health Care Services Pvt Ltd.',
    tagline = 'Together for a Healthier Life',
    customLogoUrl,
    showQRCode = true,
    showBarcode = true,
    renderQR,
    renderBarcode,
}) => {
    const hasPhoto = Boolean(user.photo);
    const initials = (user.name || 'U')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(w => w[0].toUpperCase())
        .join('');
    const jobId = `JOB-${(user.id || '001').replace(/\D/g, '').slice(-3).padStart(3, '0') || '101'}`;
    const qrData = `ID:${empId}|NAME:${user.name}|DEPT:${user.department}|ROLE:${user.role}`;

    const navy = darkColor || '#0B2D5C';
    const blue = primaryColor || '#0077C8';
    const green = variant === 'vhcs-health' ? '#4CAF50' : '#00AEEF';

    const renderAvatar = (roundedClass: string, borderCol: string, sizeClass = 'w-[96px] h-[96px]') => (
        <div
            className={`${sizeClass} ${roundedClass} overflow-hidden border-[3px] shadow-md flex items-center justify-center`}
            style={{ borderColor: borderCol, backgroundColor: hasPhoto ? '#f1f5f9' : navy }}
        >
            {hasPhoto ? (
                <img src={user.photo} alt={user.name} crossOrigin="anonymous" className="w-full h-full object-cover" />
            ) : (
                <span className="text-white font-black text-3xl tracking-wider select-none leading-none">
                    {initials}
                </span>
            )}
        </div>
    );

    // Variant 2: Left Vertical Navy Ribbon
    if (variant === 'vhcs-ribbon') {
        return (
            <div className="print-card-box w-[240px] h-[380px] rounded-[16px] overflow-hidden shadow-2xl bg-white relative flex border border-slate-200 select-none font-sans">
                {/* Left vertical ribbon */}
                <div
                    className="w-7 h-full flex items-center justify-center shrink-0 relative"
                    style={{ background: `linear-gradient(180deg, ${navy} 0%, ${blue} 100%)` }}
                >
                    <span
                        className="text-white text-[9.5px] font-bold tracking-wider whitespace-nowrap uppercase"
                        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                    >
                        {companyName}
                    </span>
                </div>
                <div className="flex-1 flex flex-col justify-between items-center px-3 py-3 relative">
                    <div className="pt-1">
                        <VistaranBrandLogo customLogoUrl={customLogoUrl} compact />
                    </div>
                    <div className="flex flex-col items-center">
                        {renderAvatar('rounded-md', navy, 'w-[92px] h-[102px]')}
                        <div
                            className="mt-3 px-4 py-1.5 rounded-md text-white font-black text-[12px] leading-normal text-center shadow-sm w-[178px] break-words"
                            style={{ backgroundColor: navy }}
                        >
                            {user.name}
                        </div>
                        <p className="text-[10px] font-bold text-slate-800 mt-1 text-center leading-normal">
                            {user.designation || user.role}
                        </p>
                    </div>

                    <div className="w-full text-[9.5px] leading-normal space-y-1 px-1 text-slate-700">
                        <div className="flex">
                            <span className="w-[68px] shrink-0 font-bold text-slate-900">Employee ID</span>
                            <span className="font-semibold break-all">: {empId}</span>
                        </div>
                        <div className="flex">
                            <span className="w-[68px] shrink-0 font-bold text-slate-900">Job ID</span>
                            <span className="font-semibold break-all">: {jobId}</span>
                        </div>
                        <div className="flex">
                            <span className="w-[68px] shrink-0 font-bold text-slate-900">Department</span>
                            <span className="font-semibold break-words">: {user.department || 'Staff'}</span>
                        </div>
                    </div>

                    {showBarcode && (
                        <div className="w-full flex justify-center py-0.5">
                            {renderBarcode(empId, '#0f172a', 1.25, 22)}
                        </div>
                    )}

                    <div
                        className="w-[calc(100%+24px)] -mx-3 -mb-3 py-2 text-center text-white text-[9px] font-bold italic"
                        style={{ background: `linear-gradient(90deg, ${navy} 0%, ${blue} 100%)` }}
                    >
                        {tagline}
                    </div>
                </div>
            </div>
        );
    }

    // Variant 3: Executive Deep Navy Header
    if (variant === 'vhcs-classic') {
        return (
            <div className="print-card-box w-[240px] h-[380px] rounded-[16px] overflow-hidden shadow-2xl bg-white relative flex flex-col justify-between border border-slate-200 select-none font-sans">
                {/* Deep Navy Angled Header */}
                <div className="relative h-[108px] w-full flex flex-col items-center pt-4" style={{ backgroundColor: navy }}>
                    <VistaranBrandLogo customLogoUrl={customLogoUrl} darkText={false} compact />
                    <svg className="absolute -bottom-px left-0 w-full h-9" viewBox="0 0 240 40" preserveAspectRatio="none">
                        <path d="M0,40 L120,6 L240,40 Z" fill="#ffffff" />
                    </svg>
                </div>

                {/* Overlapping Photo */}
                <div className="flex flex-col items-center -mt-12 z-10 px-4">
                    {renderAvatar('rounded-lg', '#ffffff', 'w-[96px] h-[104px]')}
                </div>

                {/* Full-width Navy Name Strip */}
                <div className="w-full py-2 px-3 text-center text-white mt-2 shadow-sm" style={{ backgroundColor: navy }}>
                    <p className="text-[13px] font-black leading-normal break-words">{user.name}</p>
                    <p className="text-[9.5px] font-semibold leading-normal text-sky-200">{user.designation || user.role}</p>
                </div>

                {/* Details */}
                <div className="px-5 text-[10px] leading-normal space-y-1 text-slate-700">
                    <div className="flex">
                        <span className="w-[74px] shrink-0 font-bold text-slate-900">Employee ID</span>
                        <span className="font-semibold break-all">: {empId}</span>
                    </div>
                    <div className="flex">
                        <span className="w-[74px] shrink-0 font-bold text-slate-900">Job ID</span>
                        <span className="font-semibold break-all">: {jobId}</span>
                    </div>
                    <div className="flex">
                        <span className="w-[74px] shrink-0 font-bold text-slate-900">Department</span>
                        <span className="font-semibold break-words">: {user.department || 'Staff'}</span>
                    </div>
                </div>

                {showBarcode && (
                    <div className="w-full flex justify-center px-4">
                        {renderBarcode(empId, '#0f172a', 1.3, 24)}
                    </div>
                )}

                <div
                    className="w-full py-2.5 text-center text-white text-[9.5px] font-bold italic"
                    style={{ background: `linear-gradient(90deg, ${navy} 0%, ${blue} 100%)` }}
                >
                    {tagline}
                </div>
            </div>
        );
    }

    // Variant 1 (`vhcs-wave`) & Variant 4 (`vhcs-health`)
    const isHealth = variant === 'vhcs-health';
    return (
        <div className="print-card-box w-[240px] h-[380px] rounded-[16px] overflow-hidden shadow-2xl bg-white relative flex flex-col justify-between border border-slate-200 select-none font-sans">
            {/* Decorative Top Wave */}
            <svg className="absolute top-0 left-0 w-full h-24 pointer-events-none" viewBox="0 0 240 96" preserveAspectRatio="none">
                {isHealth ? (
                    <>
                        <path d="M150,0 C190,15 215,35 240,58 L240,0 Z" fill={blue} />
                        <path d="M168,0 C198,10 220,24 240,42 L240,0 Z" fill="#5BB43A" />
                    </>
                ) : (
                    <>
                        <path d="M0,0 L240,0 L240,22 C170,6 90,10 0,48 Z" fill={navy} />
                        <path d="M0,0 L120,0 C65,12 28,36 0,72 Z" fill={blue} />
                        <path d="M0,0 L80,0 C40,10 18,30 0,58 Z" fill="#00AEEF" opacity="0.7" />
                    </>
                )}
            </svg>

            {/* Logo */}
            <div className="relative z-10 pt-6 px-3">
                <VistaranBrandLogo customLogoUrl={customLogoUrl} />
            </div>

            {/* Photo */}
            <div className="relative z-10 flex flex-col items-center mt-1">
                {renderAvatar(isHealth ? 'rounded-md' : 'rounded-full', isHealth ? navy : blue, 'w-[96px] h-[96px]')}

                {/* Pill Name Banner */}
                <div
                    className="mt-2.5 px-4 py-2 rounded-full text-white text-center shadow-md w-[204px]"
                    style={{ backgroundColor: navy }}
                >
                    <p className="text-[12px] font-black leading-normal break-words">{user.name}</p>
                    {!isHealth && (
                        <p className="text-[8.5px] font-semibold leading-normal text-sky-200">{user.designation || user.role}</p>
                    )}
                </div>
                {isHealth && (
                    <p className="text-[10px] font-bold leading-normal text-slate-800 mt-1 text-center w-[200px]">
                        {user.designation || user.role}
                    </p>
                )}
            </div>

            {/* Icon Info Rows */}
            <div className="relative z-10 px-4 text-[9.5px] leading-normal space-y-1.5 text-slate-800">
                <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full text-white flex items-center justify-center text-[7px] shrink-0" style={{ backgroundColor: navy }}>
                        <i className="fas fa-user" />
                    </span>
                    <span className="w-[62px] shrink-0 font-bold">Employee ID</span>
                    <span className="font-semibold break-all">: {empId}</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full text-white flex items-center justify-center text-[7px] shrink-0" style={{ backgroundColor: navy }}>
                        <i className="fas fa-briefcase" />
                    </span>
                    <span className="w-[62px] shrink-0 font-bold">Job ID</span>
                    <span className="font-semibold break-all">: {jobId}</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full text-white flex items-center justify-center text-[7px] shrink-0" style={{ backgroundColor: navy }}>
                        <i className="fas fa-building" />
                    </span>
                    <span className="w-[62px] shrink-0 font-bold">Department</span>
                    <span className="font-semibold break-words">: {user.department || 'Staff'}</span>
                </div>
            </div>

            {/* Footer with QR + Wave */}
            <div className="relative h-[68px] w-full flex items-end justify-between px-4 pb-2">
                {showQRCode ? (
                    <div className="z-10 bg-white p-0.5 rounded shadow border border-slate-200 mb-1">
                        {renderQR(qrData, 42, '#0f172a')}
                    </div>
                ) : (
                    <div />
                )}
                <svg className="absolute bottom-0 left-0 w-full h-[58px] pointer-events-none" viewBox="0 0 240 58" preserveAspectRatio="none">
                    <path d="M0,58 C65,45 120,12 240,18 L240,58 Z" fill={navy} />
                    <path d="M0,58 C80,38 145,4 240,8 L240,18 C145,14 75,46 0,58 Z" fill={green} />
                </svg>
                <div className="z-10 text-right text-white text-[9px] font-bold italic leading-tight max-w-[125px] pb-1">
                    {isHealth ? 'Work Smart\nCare Better' : tagline}
                </div>
            </div>
        </div>
    );
};

export const VhcsBackCard: React.FC<VhcsCardProps> = ({
    variant,
    user,
    empId,
    primaryColor,
    darkColor,
    companyName = 'Vistaran Health Care Services Pvt Ltd.',
    customLogoUrl,
    showQRCode = true,
    showBarcode = true,
    renderQR,
    renderBarcode,
}) => {
    const jobId = `JOB-${(user.id || '001').replace(/\D/g, '').slice(-3).padStart(3, '0') || '101'}`;
    const qrData = `ID:${empId}|NAME:${user.name}|DEPT:${user.department}|ROLE:${user.role}`;
    const navy = darkColor || '#0B2D5C';
    const blue = primaryColor || '#0077C8';
    const isRibbon = variant === 'vhcs-ribbon';

    return (
        <div className="print-card-box w-[240px] h-[380px] rounded-[16px] overflow-hidden shadow-2xl bg-white relative flex flex-col justify-between border border-slate-200 select-none font-sans">
            <div className="pt-3 pb-1 px-4 shrink-0">
                <VistaranBrandLogo customLogoUrl={customLogoUrl} compact />
            </div>

            <div className="px-3.5 py-1 flex-1 flex flex-col justify-between gap-1.5 z-10 min-h-0">
                {isRibbon ? (
                    <>
                        <div className="rounded-lg overflow-hidden border" style={{ borderColor: navy }}>
                            <div className="py-1 text-center text-white text-[10.5px] font-black tracking-wide leading-normal" style={{ backgroundColor: navy }}>
                                Employee Guidelines
                            </div>
                            <div className="p-2.5 space-y-2 text-[9px] font-semibold text-slate-700 leading-snug">
                                <div className="flex items-start gap-2">
                                    <span className="w-3.5 h-3.5 rounded-full text-white flex items-center justify-center text-[7px] shrink-0 mt-0.5" style={{ backgroundColor: blue }}>
                                        <i className="fas fa-check leading-none" />
                                    </span>
                                    <span>This ID is non-transferable and valid only for company use.</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <span className="w-3.5 h-3.5 rounded-full text-white flex items-center justify-center text-[7px] shrink-0 mt-0.5" style={{ backgroundColor: blue }}>
                                        <i className="fas fa-check leading-none" />
                                    </span>
                                    <span>Keep this ID secure at all times.</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <span className="w-3.5 h-3.5 rounded-full text-white flex items-center justify-center text-[7px] shrink-0 mt-0.5" style={{ backgroundColor: blue }}>
                                        <i className="fas fa-check leading-none" />
                                    </span>
                                    <span>Report loss or damage immediately to HR / Admin.</span>
                                </div>
                            </div>
                        </div>
                        {showQRCode && (
                            <div className="flex justify-center pt-1 pb-1">
                                <div className="p-1 bg-white rounded-md border border-slate-200 shadow-sm">
                                    {renderQR(qrData, 58, '#0f172a')}
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    <>
                        {/* Employee Details Box */}
                        <div className="rounded-lg overflow-hidden border bg-white shrink-0" style={{ borderColor: navy }}>
                            <div className="py-1 text-center text-white text-[10.5px] font-black tracking-wide leading-normal" style={{ backgroundColor: navy }}>
                                Employee Details
                            </div>
                            <div className="px-2.5 py-2 space-y-1 text-[9px] leading-normal text-slate-800">
                                <div className="flex">
                                    <span className="w-[62px] shrink-0 font-bold">Name</span>
                                    <span className="font-semibold break-words">: {user.name}</span>
                                </div>
                                <div className="flex">
                                    <span className="w-[62px] shrink-0 font-bold">Designation</span>
                                    <span className="font-semibold break-words">: {user.designation || user.role}</span>
                                </div>
                                <div className="flex">
                                    <span className="w-[62px] shrink-0 font-bold">Employee ID</span>
                                    <span className="font-semibold break-all">: {empId}</span>
                                </div>
                                <div className="flex">
                                    <span className="w-[62px] shrink-0 font-bold">Job ID</span>
                                    <span className="font-semibold break-all">: {jobId}</span>
                                </div>
                                <div className="flex">
                                    <span className="w-[62px] shrink-0 font-bold">Department</span>
                                    <span className="font-semibold break-words">: {user.department || 'Staff'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Guidelines Icons */}
                        <div className="space-y-1.5 text-[8.5px] font-semibold text-slate-700 leading-snug px-0.5">
                            <div className="flex items-start gap-2">
                                <span className="w-3.5 h-3.5 rounded-full text-white flex items-center justify-center text-[7px] shrink-0 mt-0.5" style={{ backgroundColor: navy }}>
                                    <i className="fas fa-shield-alt leading-none" />
                                </span>
                                <span>This ID is non-transferable and valid only for company use.</span>
                            </div>
                            <div className="flex items-start gap-2">
                                <span className="w-3.5 h-3.5 rounded-full text-white flex items-center justify-center text-[7px] shrink-0 mt-0.5" style={{ backgroundColor: navy }}>
                                    <i className="fas fa-lock leading-none" />
                                </span>
                                <span>Keep this ID secure at all times.</span>
                            </div>
                            <div className="flex items-start gap-2">
                                <span className="w-3.5 h-3.5 rounded-full text-white flex items-center justify-center text-[7px] shrink-0 mt-0.5" style={{ backgroundColor: navy }}>
                                    <i className="fas fa-info leading-none" />
                                </span>
                                <span>Report loss or damage immediately to HR / Admin.</span>
                            </div>
                        </div>

                        {showBarcode && (
                            <div className="flex justify-center py-0.5 shrink-0">
                                {renderBarcode(empId, '#0f172a', 1.25, 18)}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Bottom Wave Footer */}
            <div className="relative h-[40px] w-full shrink-0 flex items-end justify-center pb-1.5">
                <svg className="absolute bottom-0 left-0 w-full h-[40px] pointer-events-none" viewBox="0 0 240 40" preserveAspectRatio="none">
                    <path d="M0,20 C80,38 160,6 240,14 L240,40 L0,40 Z" fill={navy} />
                    <path d="M0,15 C80,32 160,2 240,10 L240,15 C160,7 80,38 0,20 Z" fill="#00AEEF" />
                </svg>
                <span className="relative z-10 text-white text-[8.5px] leading-normal font-bold text-center px-3">
                    {companyName}
                </span>
            </div>
        </div>
    );
};
