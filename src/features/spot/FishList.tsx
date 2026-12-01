import { Badge } from "@/components/ui/badge";
import { eatAdvice } from "@/lib/fish";

interface FishListProps {
  fish: { name: string; maxMeals: number }[];
}

export function FishList({ fish }: FishListProps) {
  return (
    <ul>
      {fish.map(({ name, maxMeals }) => {
        const { label, tone } = eatAdvice(maxMeals);
        return (
          <li key={name} className="flex items-center justify-between gap-3 border-b border-dashed py-2.5 text-base">
            <span>{name}</span>
            <Badge variant={tone} className="px-0">
              {label}
            </Badge>
          </li>
        );
      })}
    </ul>
  );
}
