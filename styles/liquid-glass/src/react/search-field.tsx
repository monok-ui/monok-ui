"use client";

import { forwardRef, type ForwardRefExoticComponent, type RefAttributes } from "react";
import { Search } from "lucide-react";

import { MESSAGES } from "../shared/messages.js";
import { Input, type InputProps } from "./input.js";

export type SearchFieldProps = Omit<InputProps, "type">;

const magnifier = (
  <Search size={16} strokeWidth={1.2} absoluteStrokeWidth aria-hidden />
);

/** An `Input` for searching: a magnifier icon, a "Search" placeholder and, once it has text, a button that clears it. */
export const SearchField: ForwardRefExoticComponent<SearchFieldProps & RefAttributes<HTMLInputElement>> = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  SearchFieldProps
>(function SearchField({ icon = magnifier, placeholder = MESSAGES.search, ...props }, ref) {
  return <Input ref={ref} type="search" icon={icon} placeholder={placeholder} {...props} />;
});
