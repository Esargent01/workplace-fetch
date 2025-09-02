export interface Shift {
    id: number;
    workplaceId: number;
    workerId: number | null;
    cancelledAt: string | null;
}
