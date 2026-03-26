import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SectionCard from '../components/ui/SectionCard';
import ProgressLegend from '../components/dashboard/ProgressLegend';
import WorldMapStage from '../components/dashboard/WorldMapStage';
import EmptyState from '../components/ui/EmptyState';
import { useUserProgress } from '../context/UserProgressContext';
import { countries } from '../data/countries';
import { getCountryDashboardStatus, getProgressPercent } from '../utils/progress';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { userProgress } = useUserProgress();
  const [searchQuery, setSearchQuery] = useState('');
  const countryEntries = countries.map((country) => {
    const progress = userProgress.countryProgress[country.code];

    return {
      country,
      progress,
      status: getCountryDashboardStatus(progress),
      progressPercent: getProgressPercent(progress),
    };
  });
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredCountryEntries = useMemo(
    () =>
      countryEntries.filter(({ country }) =>
        [country.name, country.continent, country.code].some((value) =>
          value.toLowerCase().includes(normalizedSearch),
        ),
      ),
    [countryEntries, normalizedSearch],
  );

  function handleSearchKeyDown(event) {
    if (event.key !== 'Enter') {
      return;
    }

    event.preventDefault();

    if (filteredCountryEntries.length === 0) {
      return;
    }

    const exactMatch = filteredCountryEntries.find(
      ({ country }) =>
        country.name.toLowerCase() === normalizedSearch || country.code.toLowerCase() === normalizedSearch,
    );
    const targetCountry = exactMatch ?? filteredCountryEntries[0];

    navigate(`/countries/${targetCountry.country.code}`);
  }

  return (
    <div>
      <SectionCard className="overflow-hidden !px-3 !py-3 sm:!px-4 sm:!py-4 lg:!px-5 lg:!py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="wr-kicker">World dashboard</p>
          </div>
          <div className="wr-subcard rounded-full px-4 py-2 text-sm font-semibold text-white">
            {filteredCountryEntries.length} / {countryEntries.length} countries
          </div>
        </div>

        <div className="mt-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search a country or continent"
            className="wr-input"
            aria-label="Search countries on the dashboard"
          />
        </div>

        <div className="mt-3">
          {filteredCountryEntries.length > 0 ? (
            <WorldMapStage
              countries={filteredCountryEntries}
              selectedCountryCode={userProgress.activeCountryCode}
            />
          ) : (
            <EmptyState
              compact
              title="No country matches this search"
              description="Try another country name, code, or continent to update the map selection."
              className="rounded-[1.85rem] p-8"
            />
          )}
        </div>

        <div className="mt-4">
          <ProgressLegend />
        </div>
      </SectionCard>
    </div>
  );
}
