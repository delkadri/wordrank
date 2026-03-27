import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { geoCentroid, geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import worldAtlas from 'world-atlas/countries-50m.json';
import { classNames } from '../../utils/classNames';
import { mvpCountryMapConfig } from './worldMapData';

const VIEW_WIDTH = 960;
const VIEW_HEIGHT = 520;

const atlasFeatures = feature(worldAtlas, worldAtlas.objects.countries).features;
const atlasCountriesById = Object.fromEntries(
  atlasFeatures.map((atlasFeature) => [atlasFeature.id, atlasFeature]),
);

const statusPalette = {
  validated: {
    fill: '#34d399',
    fillSoft: 'rgba(52, 211, 153, 0.18)',
    stroke: '#bbf7d0',
    halo: 'rgba(52, 211, 153, 0.28)',
    label: 'rgba(6, 78, 59, 0.92)',
  },
  medium: {
    fill: '#38bdf8',
    fillSoft: 'rgba(56, 189, 248, 0.16)',
    stroke: '#bae6fd',
    halo: 'rgba(56, 189, 248, 0.24)',
    label: 'rgba(8, 47, 73, 0.92)',
  },
  easy: {
    fill: '#fbbf24',
    fillSoft: 'rgba(251, 191, 36, 0.18)',
    stroke: '#fde68a',
    halo: 'rgba(251, 191, 36, 0.24)',
    label: 'rgba(120, 53, 15, 0.94)',
  },
  'not-started': {
    fill: '#94a3b8',
    fillSoft: 'rgba(148, 163, 184, 0.15)',
    stroke: '#e2e8f0',
    halo: 'rgba(148, 163, 184, 0.2)',
    label: 'rgba(15, 23, 42, 0.9)',
  },
};

function getProgressBarColor(statusKey) {
  if (statusKey === 'validated') {
    return '#34d399';
  }

  if (statusKey === 'medium') {
    return '#38bdf8';
  }

  if (statusKey === 'easy') {
    return '#fbbf24';
  }

  return '#94a3b8';
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function CountryCallout({
  entry,
  atlasFeature,
  projection,
  isSelected,
  isHovered,
  onHover,
  onLeave,
  onActivate,
}) {
  const { country, progress, status, progressPercent } = entry;
  const config = mvpCountryMapConfig[country.code];
  const palette = statusPalette[status.key] ?? statusPalette['not-started'];
  const markerCoordinates = config.coordinates ?? geoCentroid(atlasFeature);
  const marker = projection(markerCoordinates);

  if (!marker) {
    return null;
  }

  const [markerX, markerY] = marker;
  const labelWidth = config.labelWidth ?? Math.max(150, 108 + country.name.length * 4);
  const labelHeight = 58;
  const isRaised = isSelected || isHovered;
  const defaultOffsetX = markerX > 700 ? -(labelWidth + 24) : 24;
  const defaultOffsetY = markerY < 110 ? 20 : -44;
  const labelX = clamp(markerX + defaultOffsetX, 12, 960 - labelWidth - 12);
  const labelY = clamp(markerY + defaultOffsetY, 12, 520 - labelHeight - 12);
  const lineTargetX = labelX > markerX ? labelX : labelX + labelWidth;
  const lineTargetY = labelY + 22;

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onActivate();
    }
  }

  return (
    <g
      role="link"
      tabIndex={0}
      aria-label={`${country.name}, ${status.label}, ${progress?.totalScore ?? 0} points`}
      onPointerEnter={onHover}
      onPointerLeave={onLeave}
      onFocus={onHover}
      onBlur={onLeave}
      onClick={onActivate}
      onKeyDown={handleKeyDown}
      style={{ cursor: 'pointer', outline: 'none' }}
    >
      <title>{`${country.name} - ${status.label}`}</title>

      <line
        x1={markerX}
        y1={markerY}
        x2={lineTargetX}
        y2={lineTargetY}
        stroke={palette.stroke}
        strokeWidth={isRaised ? 2.1 : 1.6}
        strokeDasharray={isSelected ? '0' : '5 5'}
        opacity={0.9}
      />

      <circle
        cx={markerX}
        cy={markerY}
        r={isRaised ? 8 : 6}
        fill={isRaised ? palette.halo : 'rgba(255,255,255,0.08)'}
      />
      <circle
        cx={markerX}
        cy={markerY}
        r={isRaised ? 3.5 : 3}
        fill={palette.stroke}
      />
      <circle
        cx={markerX}
        cy={markerY}
        r={9}
        fill="transparent"
      />

      <g
        style={{
          transformOrigin: `${labelX + labelWidth / 2}px ${labelY + labelHeight / 2}px`,
          transform: isRaised ? 'translateY(-2px)' : 'translateY(0)',
          transition: 'transform 180ms ease',
        }}
      >
        <rect
          x={labelX}
          y={labelY}
          width={labelWidth}
          height={labelHeight}
          rx="19"
          fill={palette.label}
          stroke={isSelected ? palette.stroke : 'rgba(255,255,255,0.16)'}
          strokeWidth={isSelected ? 2 : 1}
          style={{
            filter: isRaised
              ? `drop-shadow(0 16px 24px ${palette.halo})`
              : 'drop-shadow(0 10px 18px rgba(2, 6, 23, 0.25))',
          }}
        />
        <text
          x={labelX + 14}
          y={labelY + 18}
          fill="rgba(226, 232, 240, 0.74)"
          fontSize="8.8"
          letterSpacing="2.6"
          style={{ textTransform: 'uppercase' }}
        >
          {country.continent}
        </text>
        <text
          x={labelX + 14}
          y={labelY + 35}
          fill="#f8fafc"
          fontSize="12.5"
          fontWeight="700"
        >
         {country.name}
        </text>
        <text
          x={labelX + 14}
          y={labelY + 49}
          fill="rgba(226, 232, 240, 0.82)"
          fontSize="9.5"
        >
          {status.shortLabel} - {progress?.totalScore ?? 0} pts
        </text>
        <rect
          x={labelX + labelWidth - 38}
          y={labelY + 42}
          width="20"
          height="5"
          rx="999"
          fill="rgba(15, 23, 42, 0.55)"
        />
        <rect
          x={labelX + labelWidth - 38}
          y={labelY + 42}
          width={Math.max(4, Math.round((20 * progressPercent) / 100))}
          height="5"
          rx="999"
          fill={getProgressBarColor(status.key)}
        />
      </g>
    </g>
  );
}

export default function WorldMapStage({ countries, selectedCountryCode }) {
  const navigate = useNavigate();
  const [hoveredCountryCode, setHoveredCountryCode] = useState(null);
  const hoverLeaveTimeoutRef = useRef(null);

  const projection = geoNaturalEarth1().fitExtent(
    [
      [6, 6],
      [954, 514],
    ],
    { type: 'Sphere' },
  );
  const path = geoPath(projection);
  const graticule = geoGraticule10();

  const mvpCountryAtlasIds = new Set(
    countries
      .map(({ country }) => mvpCountryMapConfig[country.code]?.atlasId)
      .filter(Boolean),
  );

  useEffect(() => {
    return () => {
      if (hoverLeaveTimeoutRef.current) {
        clearTimeout(hoverLeaveTimeoutRef.current);
      }
    };
  }, []);

  function showHoveredCountry(countryCode) {
    if (hoverLeaveTimeoutRef.current) {
      clearTimeout(hoverLeaveTimeoutRef.current);
      hoverLeaveTimeoutRef.current = null;
    }

    setHoveredCountryCode(countryCode);
  }

  function hideHoveredCountry() {
    if (hoverLeaveTimeoutRef.current) {
      clearTimeout(hoverLeaveTimeoutRef.current);
    }

    hoverLeaveTimeoutRef.current = setTimeout(() => {
      setHoveredCountryCode(null);
      hoverLeaveTimeoutRef.current = null;
    }, 36);
  }

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-[linear-gradient(180deg,rgba(15,23,42,0.92),rgba(2,6,23,0.98))] shadow-[0_30px_80px_rgba(2,6,23,0.42)] sm:rounded-[1.85rem]">
        <svg
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          className="h-auto w-full"
          aria-label="Accurate clickable world map for WorldRank"
        >
          <defs>
            <linearGradient id="wr-real-ocean" x1="0%" x2="100%" y1="0%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
          </defs>

          <rect width="960" height="520" fill="url(#wr-real-ocean)" />
          <g>
            <path
              d={path({ type: 'Sphere' })}
              fill="rgba(15, 23, 42, 0.45)"
              stroke="rgba(148, 163, 184, 0.22)"
              strokeWidth="1"
            />
            <path
              d={path(graticule)}
              fill="none"
              stroke="rgba(148, 163, 184, 0.08)"
              strokeWidth="0.7"
            />

            {atlasFeatures.map((atlasFeature) => {
              const isMvpCountry = mvpCountryAtlasIds.has(atlasFeature.id);

              return (
                <path
                  key={atlasFeature.id}
                  d={path(atlasFeature)}
                  fill={
                    isMvpCountry ? 'rgba(148, 163, 184, 0.18)' : 'rgba(71, 85, 105, 0.38)'
                  }
                  stroke={
                    isMvpCountry ? 'rgba(226, 232, 240, 0.16)' : 'rgba(226, 232, 240, 0.08)'
                  }
                  strokeWidth={isMvpCountry ? 0.9 : 0.5}
                />
              );
            })}

            {countries.map((entry) => {
              const config = mvpCountryMapConfig[entry.country.code];
              const atlasId = config?.atlasId;
              const atlasFeature = atlasCountriesById[atlasId];
              const palette = statusPalette[entry.status.key] ?? statusPalette['not-started'];
              const isSelected = selectedCountryCode === entry.country.code;
              const isHovered = hoveredCountryCode === entry.country.code;

              if (!atlasFeature) {
                return null;
              }

              const hotspotRadius = config?.hotspotRadius ?? 0;
              const hotspotCoordinates = config?.coordinates ?? geoCentroid(atlasFeature);
              const hotspotPoint = projection(hotspotCoordinates);

              function handleKeyDown(event) {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  navigate(`/countries/${entry.country.code}`);
                }
              }

              return (
                <g key={`${entry.country.code}-shape`}>
                  <path
                    d={path(atlasFeature)}
                    fill={palette.fillSoft}
                    stroke={palette.stroke}
                    strokeWidth={isSelected || isHovered ? 2.25 : 1.15}
                    style={{
                      filter: isSelected || isHovered
                        ? `drop-shadow(0 0 15px ${palette.halo})`
                        : 'none',
                      transition: 'stroke-width 70ms linear, filter 90ms ease, fill 90ms ease',
                    }}
                  />
                <path
                  d={path(atlasFeature)}
                  fill="rgba(255,255,255,0.001)"
                  pointerEvents="fill"
                  tabIndex={0}
                  role="link"
                  aria-label={`${entry.country.name} map region`}
                    onPointerEnter={() => showHoveredCountry(entry.country.code)}
                    onPointerLeave={hideHoveredCountry}
                    onFocus={() => showHoveredCountry(entry.country.code)}
                    onBlur={hideHoveredCountry}
                    onClick={() => navigate(`/countries/${entry.country.code}`)}
                    onKeyDown={handleKeyDown}
                    style={{
                      cursor: 'pointer',
                      outline: 'none',
                    }}
                  />
                  {hotspotRadius > 0 && hotspotPoint ? (
                    <circle
                      cx={hotspotPoint[0]}
                      cy={hotspotPoint[1]}
                      r={hotspotRadius}
                      fill="rgba(255,255,255,0.001)"
                      pointerEvents="all"
                      onPointerEnter={() => showHoveredCountry(entry.country.code)}
                      onPointerLeave={hideHoveredCountry}
                      onClick={() => navigate(`/countries/${entry.country.code}`)}
                      style={{ cursor: 'pointer' }}
                    />
                  ) : null}
                </g>
              );
            })}

            {countries
              .filter((entry) => hoveredCountryCode === entry.country.code)
              .map((entry) => (
                <CountryCallout
                  key={`${entry.country.code}-callout`}
                  entry={entry}
                  atlasFeature={
                    atlasCountriesById[mvpCountryMapConfig[entry.country.code]?.atlasId]
                  }
                  projection={projection}
                  isSelected={selectedCountryCode === entry.country.code}
                  isHovered={hoveredCountryCode === entry.country.code}
                  onHover={() => showHoveredCountry(entry.country.code)}
                  onLeave={hideHoveredCountry}
                  onActivate={() => navigate(`/countries/${entry.country.code}`)}
                />
              ))}
          </g>
        </svg>
      </div>

      <div className="grid gap-3 lg:hidden">
        {countries.map(({ country, progress, status, progressPercent }) => (
          <button
            key={country.code}
            type="button"
            onClick={() => navigate(`/countries/${country.code}`)}
            className={classNames(
              'rounded-[1.6rem] border p-4 text-left transition duration-200 hover:-translate-y-0.5',
              status.tone,
              selectedCountryCode === country.code &&
                'border-cyan-200/45 shadow-[0_16px_40px_rgba(34,211,238,0.18)]',
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-white">
                  {country.flag} {country.name}
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.25em] text-white/65">
                  {country.continent}
                </p>
              </div>
              <span className={classNames('h-3 w-3 rounded-full', status.dot)} />
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 text-sm text-white/80">
              <span>{status.shortLabel}</span>
              <span>{progress?.totalScore ?? 0} pts</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-950/40">
              <div
                className={classNames(
                  'h-full rounded-full',
                  status.key === 'validated'
                    ? 'bg-emerald-300'
                    : status.key === 'medium'
                      ? 'bg-sky-300'
                      : status.key === 'easy'
                        ? 'bg-amber-300'
                        : 'bg-slate-400',
                )}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
