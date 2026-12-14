import * as React from "react"

import { cn } from "@/lib/utils"

export const listingSurfaceClass =
  "rounded-xl border border-[var(--listing-border)] bg-white shadow-[var(--listing-shadow)]"

// Hover for cards: lift 2px + soft shadow (transform/shadow only, 200ms ease-out). See docs/plans/motion.md.
export const interactiveCardClass =
  "group/card relative transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0"

// Put on the card's main link: its ::after covers the whole card, so the card is one large tap target.
// The card must have no other positioned element between it and the link.
export const cardLinkClass = "after:absolute after:inset-0 after:content-['']"

// Put on other controls inside the card (save button, secondary links) so they stay clickable above cardLinkClass.
export const aboveCardLinkClass = "relative z-10"

// Cover photo inside an interactive card (the card must clip with overflow-hidden).
export const cardImageZoomClass = "transition-transform duration-200 ease-out group-hover/card:scale-[1.03]"

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "bg-card text-card-foreground flex flex-col gap-6 rounded-md border py-6 shadow-sm",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("leading-none font-semibold", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-6", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6 [.border-t]:pt-6", className)}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
