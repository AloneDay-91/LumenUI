import { cva, type VariantProps } from "class-variance-authority"

export const sidebarMenuButtonVariants = cva(
  // Collapsed to icons, the row keeps its box: only the first child (icon or
  // avatar) stays visible, the rest fades while the rail narrows.
  "peer/menu-button flex w-full items-center justify-start gap-2 overflow-hidden rounded-4xl text-left font-normal text-muted-foreground outline-none hover:text-foreground data-active:bg-muted data-active:font-medium data-active:text-foreground [&>:not(:first-child)]:transition-opacity [&>:not(:first-child)]:duration-200 group-data-[collapsible=icon]/sidebar:[&>:not(:first-child)]:opacity-0 group-has-[[data-slot=sidebar-menu-badge]]/menu-item:pr-9 [&>span:last-child]:truncate",
  {
    variants: {
      size: {
        default: "h-8 px-3 text-[13px]",
        sm: "h-7 px-3 text-xs",
        // An 8-size avatar centres in the 3.5rem rail with px-1.
        lg: "h-12 gap-2.5 px-2 text-[13px] group-data-[collapsible=icon]/sidebar:px-1",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
)

export type SidebarMenuButtonVariantProps = VariantProps<typeof sidebarMenuButtonVariants>
