import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Spinner } from "./Spinner";
type Variant = "primary" | "secondary" | "ghost" | "danger";
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: Variant;
    loading?: boolean;
    block?: boolean;
    children: ReactNode;
}
export function Button({ variant = "primary", loading = false, block = false, disabled, className, children, ...rest }: ButtonProps) {
    const classes = ["btn", `btn-${variant}`, block ? "btn-block" : "", className ?? ""]
        .filter(Boolean)
        .join(" ");
    return (<button className={classes} disabled={disabled || loading} {...rest}>
      {loading && <Spinner size={14}/>}
      {children}
    </button>);
}
