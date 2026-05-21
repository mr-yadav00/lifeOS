"use client";

type Category =
  | "Money"
  | "Tasks"
  | "People"
  | "Memories"
  | "Reminders"
  | "Ideas"
  | "Health"
  | "Life";

const QUICK_ACTIONS: {
  category: Category;
  emoji: string;
  template: string;
}[] = [
  { category: "Money",     emoji: "💰", template: "₹ " },
  { category: "Tasks",     emoji: "✅", template: "Need to " },
  { category: "Reminders", emoji: "🔔", template: "Remind me to " },
  { category: "People",    emoji: "👤", template: "Met " },
  { category: "Ideas",     emoji: "💡", template: "Idea: " },
  { category: "Health",    emoji: "🏃", template: "" },
  { category: "Memories",  emoji: "📸", template: "" },
  { category: "Life",      emoji: "✦",  template: "" },
];

interface QuickActionsProps {
  onSelect: (template: string, category: Category) => void;
  activeCategory: Category | null;
}

/**
 * A slim horizontally scrollable strip of category shortcut chips.
 * Tapping a chip:
 *   - Injects a category-appropriate template into the capture textarea
 *   - Locks the category so the auto-detector doesn't override it
 */
export function QuickActions({ onSelect, activeCategory }: QuickActionsProps) {
  return (
    <div
      className="flex gap-2 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      aria-label="Quick log shortcuts"
    >
      {QUICK_ACTIONS.map(({ category, emoji, template }) => {
        const isActive = activeCategory === category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelect(template, category)}
            className={`
              shrink-0 flex items-center gap-1.5
              rounded-full border px-3 py-1.5
              text-[12px] font-medium tracking-wide
              transition-all duration-150 active:scale-95
              ${
                isActive
                  ? "border-white/20 bg-white/10 text-white"
                  : "border-white/[0.07] bg-white/[0.03] text-zinc-500 hover:text-zinc-300 hover:border-white/12"
              }
            `}
            aria-pressed={isActive}
          >
            <span className="text-[13px] leading-none">{emoji}</span>
            <span>{category}</span>
          </button>
        );
      })}
    </div>
  );
}
