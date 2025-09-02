import { Workplace, Shift, WorkplaceWithShiftCount } from '../models';

const BASE_URL = 'http://localhost:3000';

async function fetchAllWorkplaces(): Promise<Workplace[]> {
    const workplaces: Workplace[] = [];
    let page = 1;
    let hasNextPage = true;

    while (hasNextPage) {
        try {
            const response = await fetch(`${BASE_URL}/workplaces?page=${page}`);
            if (!response.ok) {
                throw new Error(`Failed to fetch workplaces: ${response.statusText}`);
            }

            const data = await response.json();
            workplaces.push(...data.data);

            hasNextPage = !!data.links?.next;
            page++;
        } catch (error) {
            console.error('Error fetching workplaces:', error);
            break;
        }
    }

    return workplaces;
}

async function fetchAllShifts(): Promise<Shift[]> {
    const shifts: Shift[] = [];
    let page = 1;
    let hasNextPage = true;

    while (hasNextPage) {
        try {
            const response = await fetch(`${BASE_URL}/shifts?page=${page}`);
            if (!response.ok) {
                throw new Error(`Failed to fetch shifts: ${response.statusText}`);
            }

            const data = await response.json();
            shifts.push(...data.data);

            hasNextPage = !!data.links?.next;
            page++;
        } catch (error) {
            console.error('Error fetching shifts:', error);
            break;
        }
    }

    return shifts;
}

function getTopWorkplaces(workplaces: Workplace[], shifts: Shift[]): WorkplaceWithShiftCount[] {
    const workplaceShiftCounts = new Map<number, number>();

    workplaces.forEach(workplace => {
        workplaceShiftCounts.set(workplace.id, 0);
    });

    shifts.forEach(shift => {
        if (shift.workerId && !shift.cancelledAt) {
            const currentCount = workplaceShiftCounts.get(shift.workplaceId) || 0;
            workplaceShiftCounts.set(shift.workplaceId, currentCount + 1);
        }
    });

    const workplacesWithCounts: WorkplaceWithShiftCount[] = workplaces
        .map(workplace => ({
            name: workplace.name,
            shifts: workplaceShiftCounts.get(workplace.id) || 0
        }))
        .sort((a, b) => b.shifts - a.shifts);

    return workplacesWithCounts.slice(0, 3);
}

async function main() {
    try {
        const [workplaces, shifts] = await Promise.all([
            fetchAllWorkplaces(),
            fetchAllShifts()
        ]);

        const topWorkplaces = getTopWorkplaces(workplaces, shifts);

        console.log(JSON.stringify(topWorkplaces, null, 2));
        return JSON.stringify(topWorkplaces, null, 2);

    } catch (error) {
        console.error('Error in main function:', error);
        process.exit(1);
    }
}

main();
