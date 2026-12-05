import { cn } from "@/lib/utils"

// Shape dekoratif kotak membulat yang melayang pelan; posisi, ukuran, dan warna lewat className.
export function DecorShape({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "float-slow pointer-events-none absolute rounded-[22%]",
        className
      )}
    />
  )
}
