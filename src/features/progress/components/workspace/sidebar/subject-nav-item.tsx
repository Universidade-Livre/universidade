"use client";

import { routes } from "@/shared/lib/routes";
import { CheckCircle2, Circle } from "lucide-react";
import Link from "next/link";
import { memo } from "react";

type SubjectProgressStatus = "complete" | "in-progress" | "idle";

const getSubjectStatus = (
    completed: number,
    total: number,
): SubjectProgressStatus => {
    if (total > 0 && completed >= total) {
        return "complete";
    }
    if (completed > 0) {
        return "in-progress";
    }
    return "idle";
};

const SubjectStatusIcon = ({ status }: { status: SubjectProgressStatus }) => {
    if (status === "complete") {
        return (
            <CheckCircle2
                aria-hidden="true"
                className="h-3.5 w-3.5 text-ubl-green"
            />
        );
    }

    if (status === "in-progress") {
        return (
            <span
                aria-hidden="true"
                className="block h-3 w-3 rounded-full border-2 border-ubl-green bg-ubl-green/20"
            />
        );
    }

    return (
        <Circle
            aria-hidden="true"
            className="h-3.5 w-3.5 text-zinc-700 group-hover:text-zinc-500"
        />
    );
};

interface SubjectNavItemProps {
    slug: string;
    name: string;
    completed: number;
    total: number;
    onNavigate?: () => void;
}

export const SubjectNavItem = memo(function SubjectNavItem({
    slug,
    name,
    completed,
    total,
    onNavigate,
}: SubjectNavItemProps) {
    const status = getSubjectStatus(completed, total);

    return (
        <li>
            <Link
                href={routes.subject(slug)}
                prefetch={false}
                onClick={onNavigate}
                title={name}
                className="group flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-zinc-400 transition-colors hover:bg-surface-tertiary hover:text-zinc-100"
            >
                <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                    <SubjectStatusIcon status={status} />
                </span>

                <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                    <span className="line-clamp-2 text-xs leading-snug">{name}</span>
                    <span className="shrink-0 font-mono text-[10px] leading-none text-zinc-500">
                        {`${completed}/${total}`}
                    </span>
                </div>
            </Link>
        </li>
    );
});