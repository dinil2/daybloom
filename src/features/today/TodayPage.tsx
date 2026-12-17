import { HeroLandscape } from '@/components/scene/HeroLandscape';
import { HabitsPanel } from '@/features/habits/HabitsPanel';
import { DrinkWaterCard } from '@/components/scene/DrinkWaterCard';
import { MoodEnergyCard } from '@/components/scene/MoodEnergyCard';
import { TodayScheduleAndTasks } from '@/components/scene/TodayScheduleAndTasks';
import { LibraryShelfCard } from '@/components/scene/LibraryShelfCard';
import { SleepDialCard } from '@/components/scene/SleepDialCard';
import { ForestBreatheBalanceRow } from '@/components/scene/ForestBreatheBalanceRow';
import { useUIStore } from '@/stores/useUIStore';

export function TodayPage() {
  const { homeWidgets } = useUIStore();
  const hasRightStack = homeWidgets.water || homeWidgets.mood;

  return (
    <div className="space-y-5">
      {/* Signature Illustrated Living Meadow Hero */}
      <HeroLandscape />

      {/* Main Row: Habits + Drink Water & Mood Stack */}
      {(homeWidgets.habits || hasRightStack) && (
        <div className="grid gap-5 lg:grid-cols-12">
          {homeWidgets.habits && (
            <div className={hasRightStack ? 'lg:col-span-8 xl:col-span-9' : 'lg:col-span-12'}>
              <HabitsPanel />
            </div>
          )}
          {hasRightStack && (
            <div
              className={
                homeWidgets.habits
                  ? 'flex flex-col gap-5 lg:col-span-4 xl:col-span-3'
                  : 'grid gap-5 sm:grid-cols-2 lg:col-span-12'
              }
            >
              {homeWidgets.water && <DrinkWaterCard />}
              {homeWidgets.mood && <MoodEnergyCard />}
            </div>
          )}
        </div>
      )}

      {/* Top 3 Today + Schedule Over Time-of-Day Sky */}
      {homeWidgets.scheduleAndTasks && <TodayScheduleAndTasks />}

      {/* Library Wooden Bookshelf + Starry Sleep Moon Dial */}
      {(homeWidgets.library || homeWidgets.sleep) && (
        <div className="grid gap-5 lg:grid-cols-12">
          {homeWidgets.library && (
            <div className={homeWidgets.sleep ? 'lg:col-span-7 xl:col-span-8' : 'lg:col-span-12'}>
              <LibraryShelfCard />
            </div>
          )}
          {homeWidgets.sleep && (
            <div className={homeWidgets.library ? 'lg:col-span-5 xl:col-span-4' : 'lg:col-span-12'}>
              <SleepDialCard />
            </div>
          )}
        </div>
      )}

      {/* Forest Focus Timer + Breathe + Life Balance & Consistency */}
      {homeWidgets.forestBreatheBalance && <ForestBreatheBalanceRow />}
    </div>
  );
}
