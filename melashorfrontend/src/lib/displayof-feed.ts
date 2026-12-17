import type { FeedItem } from "../types";

export function getDeliverySourceLabel(item: FeedItem): string | null {
    const strategy = item.deliveryStrategy.toLocaleLowerCase();

    if (strategy.includes('hybrid')) {
        return 'hybrid pull'
    }

    if (strategy.includes('fanout') || strategy.includes('fan-out')) {
        return 'fan out'
    }

    return null;

}