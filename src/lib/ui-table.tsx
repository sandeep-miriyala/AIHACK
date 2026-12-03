"use client";
// ─────────────────────────────────────────────────────────────────────────────
// Table, TableHead, TableBody, TableRow, TableCell, TableContainer
//
// @yuktishaalaa/yuktai/ui has no table components, so these are plain HTML
// tables built on yuktai's <Box>: sx, className and every HTML attribute work as
// before. Styles: .yk-table* in Styles/globals.css ("TABLES").
// ─────────────────────────────────────────────────────────────────────────────
import { createContext, forwardRef, useContext } from "react";
import { Box, cx, type UIProps } from "@yuktishaalaa/yuktai/ui";

type Section = "head" | "body";
const SectionContext = createContext<Section>("body");
const SizeContext = createContext<"small" | "medium">("medium");

export const TableContainer = forwardRef<HTMLDivElement, UIProps>(function TableContainer({ className, ...rest }, ref) {
  return <Box ref={ref} className={cx("yk-table-wrap", className)} {...rest} />;
});

export const Table = forwardRef<HTMLTableElement, UIProps>(function Table({ size = "medium", stickyHeader, className, children, ...rest }, ref) {
  return (
    <SizeContext.Provider value={size}>
      <Box
        ref={ref}
        component="table"
        className={cx("yk-table", size === "small" && "yk-table--small", stickyHeader && "yk-table--sticky", className)}
        {...rest}
      >
        {children}
      </Box>
    </SizeContext.Provider>
  );
});

export const TableHead = forwardRef<HTMLTableSectionElement, UIProps>(function TableHead({ children, ...rest }, ref) {
  return (
    <SectionContext.Provider value="head">
      <Box ref={ref} component="thead" {...rest}>{children}</Box>
    </SectionContext.Provider>
  );
});

export const TableBody = forwardRef<HTMLTableSectionElement, UIProps>(function TableBody({ children, ...rest }, ref) {
  return (
    <SectionContext.Provider value="body">
      <Box ref={ref} component="tbody" {...rest}>{children}</Box>
    </SectionContext.Provider>
  );
});

export const TableRow = forwardRef<HTMLTableRowElement, UIProps>(function TableRow({ hover, selected, className, ...rest }, ref) {
  return <Box ref={ref} component="tr" className={cx(hover && "yk-row--hover", selected && "yk-row--selected", className)} aria-selected={selected || undefined} {...rest} />;
});

export const TableCell = forwardRef<HTMLTableCellElement, UIProps>(function TableCell(
  { align, variant, padding, scope, className, ...rest },
  ref
) {
  const section = useContext(SectionContext);
  const isHead = variant ? variant === "head" : section === "head";
  return (
    <Box
      ref={ref}
      component={isHead ? "th" : "td"}
      scope={isHead ? scope ?? "col" : scope}
      className={cx("yk-cell", align && align !== "inherit" && `yk-cell--${align}`, padding === "none" && "yk-cell--flush", padding === "checkbox" && "yk-cell--check", className)}
      {...rest}
    />
  );
});
