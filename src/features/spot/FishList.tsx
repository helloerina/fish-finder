import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { eatAdvice } from "@/lib/fish";
import { Fragment } from "react";

interface FishListProps {
  fish: { name: string; maxMeals: number }[];
}

export function FishList({ fish }: FishListProps) {
  return (
    <Card className="gap-0 py-0">
      {fish.map(({ name, maxMeals }, i) => {
        const { label, tone } = eatAdvice(maxMeals);
        return (
          <Fragment key={name}>
            {i > 0 && <Separator />}
            <div className="flex min-h-11 items-center justify-between gap-3 px-4 text-sm">
              <span>{name}</span>
              <Badge variant={tone}>{label}</Badge>
            </div>
          </Fragment>
        );
      })}
    </Card>
  );
}
