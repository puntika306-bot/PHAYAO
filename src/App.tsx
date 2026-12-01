import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  MapPin,
  Moon,
  RotateCcw,
  Sun,
  Sunrise,
  X,
} from 'lucide-react';
import { CampusViewport, CameraRequest } from './campus/CampusViewport';
import {
  CAMPUS_LOCATIONS,
  CampusLocation,
  CampusZone,
  OVERVIEW_CAMERA,
  ZONE_OPTIONS,
} from './campus/locations';

function formatThaiClock(hour: number): string {
  const wholeHours = Math.floor(hour);
  const mins = Math.round((hour - wholeHours) * 60);
  const adjustedHours = mins === 60 ? wholeHours + 1 : wholeHours;
  const adjustedMins = mins === 60 ? 0 : mins;
  const hh = String(adjustedHours).padStart(2, '0');
  const mm = String(adjustedMins).padStart(2, '0');
  return `${hh}:${mm} น.`;
}

function getTimePhaseLabel(hour: number): string {
  if (hour >= 19.0 || hour < 6.5) return 'กลางคืน · เปิดไฟอาคารและไฟถนน';
  if (hour >= 17.0) return 'ยามเย็น · พระอาทิตย์กำลังตก';
  if (hour < 8.0) return 'ยามเช้า · แสงแดดอ่อน';
  return 'กลางวัน · แสงธรรมชาติสว่างสดใส';
}

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoneFilter, setZoneFilter] = useState<CampusZone>('all');
  const [timeHour, setTimeHour] = useState<number>(10.5);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [leftOpen, setLeftOpen] = useState<boolean>(true);
  const [cameraRequest, setCameraRequest] = useState<CameraRequest>({
    position: OVERVIEW_CAMERA.position,
    target: OVERVIEW_CAMERA.target,
    nonce: 0,
  });

  const isNightUi = timeHour >= 18.2 || timeHour < 6.4;

  const filteredLocations = useMemo(() => {
    if (zoneFilter === 'all') return CAMPUS_LOCATIONS;
    return CAMPUS_LOCATIONS.filter((loc) => loc.zone === zoneFilter);
  }, [zoneFilter]);

  const selectedLocation: CampusLocation | null = useMemo(
    () => CAMPUS_LOCATIONS.find((l) => l.id === selectedId) ?? null,
    [selectedId]
  );

  const handleSelectLocation = (id: string | null) => {
    if (!id) {
      setSelectedId(null);
      setCameraRequest((prev) => ({
        position: OVERVIEW_CAMERA.position,
        target: OVERVIEW_CAMERA.target,
        nonce: prev.nonce + 1,
      }));
      return;
    }

    const loc = CAMPUS_LOCATIONS.find((l) => l.id === id);
    if (!loc) return;
    setSelectedId(loc.id);
    setCameraRequest((prev) => ({
      position: loc.cameraPos,
      target: loc.targetPos,
      nonce: prev.nonce + 1,
    }));
  };

  const handleStepLocation = (dir: -1 | 1) => {
    const list = filteredLocations.length > 0 ? filteredLocations : CAMPUS_LOCATIONS;
    const idx = list.findIndex((l) => l.id === selectedId);
    const nextIdx =
      idx === -1 ? 0 : (idx + dir + list.length) % list.length;
    handleSelectLocation(list[nextIdx].id);
  };

  const panelSurface = isNightUi
    ? 'bg-slate-900/95 text-slate-100 border-slate-700/90'
    : 'bg-white/95 text-slate-800 border-slate-200/90';

  const mutedText = isNightUi ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      {/* Interactive 3D Campus Canvas + Floating Thai Labels */}
      <CampusViewport
        selectedId={selectedId}
        onSelectLocation={handleSelectLocation}
        cameraRequest={cameraRequest}
        timeHour={timeHour}
        showLabels={showLabels}
      />

      {/* Top Header Bar */}
      <header className="pointer-events-none fixed top-3 right-3 left-3 z-30 flex items-center justify-between gap-3">
        <div
          className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-2.5 shadow-md ${panelSurface}`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-600 text-white">
            <Compass className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display truncate text-sm font-bold tracking-tight sm:text-base">
              วิทยาลัยเกษตรและเทคโนโลยีพะเยา
            </h1>
            <p className={`truncate text-xs ${mutedText}`}>
              แผนที่ 3 มิติแบบโต้ตอบได้ · Low-Poly Campus Map
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold shadow-md transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-500 ${panelSurface} ${
              isNightUi ? 'hover:bg-slate-800' : 'hover:bg-slate-50'
            }`}
          >
            {showLabels ? <Eye className="h-4 w-4 text-sky-500" /> : <EyeOff className="h-4 w-4" />}
            <span className="hidden sm:inline">{showLabels ? 'แสดงป้ายชื่อ' : 'ซ่อนป้ายชื่อ'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectLocation(null)}
            className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-md transition-colors hover:bg-sky-700 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-500"
          >
            <RotateCcw className="h-4 w-4" />
            <span>ภาพรวม</span>
          </button>
        </div>
      </header>

      {/* Left Menu: Select Building / Zone */}
      <aside className="pointer-events-none fixed top-20 bottom-14 left-3 z-20 flex items-start gap-2">
        {leftOpen && (
          <div
            className={`pointer-events-auto flex max-h-full w-64 flex-col rounded-xl border shadow-lg sm:w-72 ${panelSurface}`}
          >
            <div className="flex items-center justify-between border-b border-inherit px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-sky-600" />
                <h2 className="font-display text-sm font-bold">เลือกอาคารและสถานที่</h2>
              </div>
              <button
                type="button"
                onClick={() => setLeftOpen(false)}
                aria-label="พับเมนูอาคาร"
                className={`rounded-lg p-1 transition-colors ${
                  isNightUi ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>

            {/* Zone Filter Tabs */}
            <div className="grid grid-cols-5 gap-1 border-b border-inherit p-2">
              {ZONE_OPTIONS.map((z) => {
                const active = zoneFilter === z.id;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => setZoneFilter(z.id)}
                    className={`rounded-lg px-1 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-sky-600 text-white'
                        : isNightUi
                          ? 'text-slate-300 hover:bg-slate-800'
                          : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {z.label}
                  </button>
                );
              })}
            </div>

            {/* Building List */}
            <div className="campus-scroll flex-1 space-y-1 overflow-y-auto p-2">
              <button
                type="button"
                onClick={() => handleSelectLocation(null)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors ${
                  selectedId === null
                    ? 'bg-sky-600 text-white'
                    : isNightUi
                      ? 'text-slate-200 hover:bg-slate-800'
                      : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>ภาพรวมทั้งวิทยาลัย</span>
                <span className="text-[11px] opacity-80">360°</span>
              </button>

              {filteredLocations.map((loc) => {
                const active = selectedId === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleSelectLocation(loc.id)}
                    className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left transition-colors ${
                      active
                        ? 'bg-sky-600 text-white'
                        : isNightUi
                          ? 'hover:bg-slate-800'
                          : 'hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: active ? '#fde047' : loc.accentColor }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold">{loc.name}</div>
                      <div
                        className={`truncate text-[11px] ${
                          active ? 'text-sky-100' : mutedText
                        }`}
                      >
                        {loc.zoneLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!leftOpen && (
          <button
            type="button"
            onClick={() => setLeftOpen(true)}
            className={`pointer-events-auto flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold shadow-md transition-colors ${panelSurface}`}
          >
            <MapPin className="h-4 w-4 text-sky-600" />
            <span>รายการอาคาร</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </aside>

      {/* Right Control Bar: Day / Night Time Adjustment */}
      <aside className="pointer-events-none fixed top-20 right-3 z-20 flex flex-col items-end">
        <div
          className={`pointer-events-auto w-56 rounded-xl border p-3.5 shadow-lg sm:w-60 ${panelSurface}`}
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold">เวลา กลางวัน / กลางคืน</span>
            <span className="font-mono text-xs font-semibold tabular-nums text-sky-500">
              {formatThaiClock(timeHour)}
            </span>
          </div>

          <p className={`mt-1 text-[11px] ${mutedText}`}>{getTimePhaseLabel(timeHour)}</p>

          {/* Time-of-Day Range Slider */}
          <div className="mt-3">
            <input
              type="range"
              aria-label="ปรับเวลา กลางวันและกลางคืน"
              min={6}
              max={23}
              step={0.1}
              value={timeHour}
              onChange={(e) => setTimeHour(parseFloat(e.target.value))}
              className="time-slider w-full rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, #fbbf24 0%, #38bdf8 32%, #f97316 68%, #1e293b 100%)',
              }}
            />
          </div>

          {/* Preset Quick Buttons */}
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setTimeHour(10.5)}
              className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
                timeHour >= 7 && timeHour < 16.5
                  ? 'bg-sky-600 text-white'
                  : isNightUi
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>กลางวัน</span>
            </button>

            <button
              type="button"
              onClick={() => setTimeHour(17.7)}
              className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
                timeHour >= 16.5 && timeHour < 18.8
                  ? 'bg-amber-500 text-white'
                  : isNightUi
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Sunrise className="h-3.5 w-3.5" />
              <span>เย็น</span>
            </button>

            <button
              type="button"
              onClick={() => setTimeHour(20.8)}
              className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
                timeHour >= 18.8 || timeHour < 7
                  ? 'bg-indigo-600 text-white'
                  : isNightUi
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>กลางคืน</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Bottom Selected Building Info Card */}
      {selectedLocation && (
        <div className="pointer-events-none fixed right-3 bottom-12 left-3 z-20 flex justify-center">
          <div
            className={`pointer-events-auto w-full max-w-lg rounded-xl border p-4 shadow-xl ${panelSurface}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className={`text-xs font-medium ${mutedText}`}>
                  {selectedLocation.zoneLabel} · {selectedLocation.highlight}
                </div>
                <h3 className="font-display mt-0.5 text-base font-bold">
                  {selectedLocation.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="ปิดรายละเอียดอาคาร"
                className={`shrink-0 rounded-lg p-1.5 transition-colors ${
                  isNightUi ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className={`mt-1.5 text-xs leading-relaxed sm:text-sm ${mutedText}`}>
              {selectedLocation.description}
            </p>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-inherit pt-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStepLocation(-1)}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    isNightUi
                      ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>ก่อนหน้า</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStepLocation(1)}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    isNightUi
                      ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>ถัดไป</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleSelectLocation(null)}
                className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-700"
              >
                กลับสู่มุมมองภาพรวม
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Bottom Controls Help Hint */}
      <div className="pointer-events-none fixed right-3 bottom-3 left-3 z-10 flex justify-center">
        <div
          className={`rounded-lg border px-3 py-1 text-[11px] font-medium shadow-sm ${panelSurface}`}
        >
          ลากเมาส์เพื่อหมุน 360° · เลื่อนล้อเมาส์เพื่อซูมเข้า-ออก · คลิกขวาเพื่อเลื่อนมุมมอง · คลิกที่ป้ายหรือตัวอาคารเพื่อดูใกล้ชิด
        </div>
      </div>
    </div>
  );
}
