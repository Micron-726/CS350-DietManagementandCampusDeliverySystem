import { ButtonLink } from "@/components/button-link";
import type { Account } from "@/lib/auth";
import { T } from "@/components/i18n/t";

export function storePath(path: string, restaurantId: string) {
  return `${path}?restaurant=${restaurantId}`;
}

export function RestaurantLinks({ account, selectedId, path }: {
  account: Account;
  selectedId: string;
  path: "/store/menu" | "/store/orders";
}) {
  if (account.restaurants.length < 2) return null;
  return (
    <nav aria-labelledby="restaurant-links" className="flex flex-wrap gap-2">
      <span id="restaurant-links" className="sr-only"><T>식당 선택</T></span>
      {account.restaurants.map((restaurant) => (
        <ButtonLink href={storePath(path, restaurant.id)} key={restaurant.id}
 variant={selectedId === restaurant.id ? "secondary" : "outline"} aria-current={selectedId === restaurant.id ? "page" : undefined}>
          {restaurant.name}
        </ButtonLink>
      ))}
    </nav>
  );
}
