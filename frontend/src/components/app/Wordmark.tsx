import { cn } from "@/lib/utils"

type WordmarkProps = {
  iconOnly?: boolean
  className?: string
}

export function Wordmark({ iconOnly = false, className }: WordmarkProps) {
  return (
    <img
      src={iconOnly ? "/landing/logo-mark.png" : "/landing/logo-fixkarier.png"}
      alt="FixKarier"
      className={cn(
        iconOnly ? "size-8 object-contain" : "h-8 w-auto object-contain",
        className
      )}
    />
  )
}
