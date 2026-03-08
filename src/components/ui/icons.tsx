/**
 * Icon Bridge Module — Bauhaus Design System
 *
 * Maps Lucide React icon names to Google Material Symbols Outlined equivalents.
 * Import icons from "@/components/ui/icons" instead of "lucide-react".
 *
 * Each export is a React component that renders a <span> with the
 * `material-symbols-outlined` class and the corresponding symbol name.
 * The bridge CSS in index.css handles sizing (1em × 1em, font-size: inherit).
 */

import * as React from "react";

interface IconProps extends React.HTMLAttributes<HTMLSpanElement> {
  className?: string;
  /** Matches Lucide's `size` prop — sets width/height via inline style */
  size?: number | string;
}

function createIcon(symbolName: string, displayName: string) {
  const Icon = React.forwardRef<HTMLSpanElement, IconProps>(
    (
      { className = "", size, style, ...props }: IconProps,
      ref: React.Ref<HTMLSpanElement>,
    ) => {
      const sizeStyle =
        size != null
          ? {
              fontSize: typeof size === "number" ? `${size}px` : size,
              ...style,
            }
          : style;

      return (
        <span
          ref={ref}
          className={`material-symbols-outlined ${className}`}
          style={sizeStyle}
          aria-hidden="true"
          {...props}
        >
          {symbolName}
        </span>
      );
    },
  );
  Icon.displayName = displayName;
  return Icon;
}

// ── Lucide → Material Symbols mapping (35 icons) ───────────────────────

export const AlertCircle = createIcon("error", "AlertCircle");
export const ArrowLeft = createIcon("arrow_back", "ArrowLeft");
export const ArrowRight = createIcon("arrow_forward", "ArrowRight");
export const CheckCircle = createIcon("check_circle", "CheckCircle");
export const CheckIcon = createIcon("check", "CheckIcon");
export const ChevronDownIcon = createIcon(
  "keyboard_arrow_down",
  "ChevronDownIcon",
);
export const ChevronLeftIcon = createIcon("chevron_left", "ChevronLeftIcon");
export const ChevronRight = createIcon("chevron_right", "ChevronRight");
export const ChevronRightIcon = createIcon("chevron_right", "ChevronRightIcon");
export const ChevronUpIcon = createIcon("keyboard_arrow_up", "ChevronUpIcon");
export const CircleCheckIcon = createIcon("check_circle", "CircleCheckIcon");
export const CircleIcon = createIcon("circle", "CircleIcon");
export const Download = createIcon("download", "Download");
export const GripVerticalIcon = createIcon(
  "drag_indicator",
  "GripVerticalIcon",
);
export const Home = createIcon("home", "Home");
export const InfoIcon = createIcon("info", "InfoIcon");
export const LayoutDashboard = createIcon("dashboard", "LayoutDashboard");
export const Loader2Icon = createIcon("progress_activity", "Loader2Icon");
export const LogOut = createIcon("logout", "LogOut");
export const MinusIcon = createIcon("remove", "MinusIcon");
export const MoreHorizontal = createIcon("more_horiz", "MoreHorizontal");
export const MoreHorizontalIcon = createIcon(
  "more_horiz",
  "MoreHorizontalIcon",
);
export const OctagonXIcon = createIcon("block", "OctagonXIcon");
export const Package = createIcon("inventory_2", "Package");
export const PanelLeftIcon = createIcon("menu", "PanelLeftIcon");
export const Pencil = createIcon("edit", "Pencil");
export const Plus = createIcon("add", "Plus");
export const SearchIcon = createIcon("search", "SearchIcon");
export const Trash2 = createIcon("delete", "Trash2");
export const TriangleAlertIcon = createIcon("warning", "TriangleAlertIcon");
export const UserCog = createIcon("manage_accounts", "UserCog");
export const Users = createIcon("group", "Users");
export const X = createIcon("close", "X");
export const XIcon = createIcon("close", "XIcon");
export const XCircle = createIcon("cancel", "XCircle");

// Additional Bauhaus icons (not from Lucide mapping)
export const Sell = createIcon("sell", "Sell");
