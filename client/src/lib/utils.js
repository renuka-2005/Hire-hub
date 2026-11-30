import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}
export function formatCurrency(amount) {
    if (amount >= 100000)
        return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000)
        return `₹${(amount / 1000).toFixed(1)}K`;
    return `₹${amount}`;
}
export function formatLPA(lpa) {
    return `${lpa} LPA`;
}
export function formatDate(date) {
    return new Date(date).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}
export function formatDateTime(date) {
    return new Date(date).toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}
export function timeAgo(date) {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    if (seconds < 60)
        return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60)
        return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24)
        return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7)
        return `${days}d ago`;
    return formatDate(date);
}
export function getInitials(name) {
    return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}
export function getStatusColor(status) {
    const colors = {
        applied: 'bg-blue-100 text-blue-700',
        under_review: 'bg-yellow-100 text-yellow-700',
        shortlisted: 'bg-purple-100 text-purple-700',
        assessment_scheduled: 'bg-amber-100 text-amber-700',
        interview_scheduled: 'bg-indigo-100 text-indigo-700',
        interviewed: 'bg-cyan-100 text-cyan-700',
        selected: 'bg-green-100 text-green-700',
        rejected: 'bg-red-100 text-red-700',
        withdrawn: 'bg-gray-100 text-gray-700',
        on_hold: 'bg-orange-100 text-orange-700',
        active: 'bg-green-100 text-green-700',
        closed: 'bg-red-100 text-red-700',
        draft: 'bg-gray-100 text-gray-700',
        pending: 'bg-yellow-100 text-yellow-700',
        verified: 'bg-green-100 text-green-700',
        approved: 'bg-green-100 text-green-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
}
export function getJobTypeColor(type) {
    const colors = {
        'full-time': 'bg-green-100 text-green-700',
        internship: 'bg-blue-100 text-blue-700',
        contract: 'bg-orange-100 text-orange-700',
        'part-time': 'bg-purple-100 text-purple-700',
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
}
export function truncateText(text, maxLength) {
    if (text.length <= maxLength)
        return text;
    return text.substring(0, maxLength) + '...';
}
export function calculateDaysLeft(deadline) {
    const diff = new Date(deadline).getTime() - new Date().getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
}
