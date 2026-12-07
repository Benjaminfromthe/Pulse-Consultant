'use client'

import { useEffect, useState } from 'react'

const MOTION_KEY = 'pulse:motion'
const DENSITY_KEY = 'pulse:density'

type MotionPreference = 'system' | 'reduce' | 'full'
type DensityPreference = 'comfortable' | 'compact'

function applyPreferences(motion: MotionPreference, density: DensityPreference) {
  const root = document.documentElement
  root.dataset.motionPreference = motion
  root.dataset.reduceMotion = motion === 'reduce' ? 'true' : motion === 'full' ? 'false' : 'system'
  root.dataset.density = density
}

export default function SettingsPreferences() {
  const [motion, setMotion] = useState<MotionPreference>('system')
  const [density, setDensity] = useState<DensityPreference>('comfortable')
  const [saved, setSaved] = useState('')

  useEffect(() => {
    const storedMotion = (localStorage.getItem(MOTION_KEY) as MotionPreference | null) || 'system'
    const storedDensity = (localStorage.getItem(DENSITY_KEY) as DensityPreference | null) || 'comfortable'
    setMotion(storedMotion); setDensity(storedDensity); applyPreferences(storedMotion, storedDensity)
  }, [])

  function updateMotion(value: MotionPreference) { setMotion(value); localStorage.setItem(MOTION_KEY, value); applyPreferences(value, density); setSaved('Preferences saved.'); }
  function updateDensity(value: DensityPreference) { setDensity(value); localStorage.setItem(DENSITY_KEY, value); applyPreferences(motion, value); setSaved('Preferences saved.'); }

  const inputClass = 'w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#10243D] focus:outline-none focus:ring-2 focus:ring-[#087F75]/20 focus:border-[#087F75]'
  const labelClass = 'block text-sm font-semibold text-[#10243D] mb-1.5'

  return (
    <section className="bg-white rounded-xl shadow-sm p-6 md:p-8" aria-labelledby="preferences-heading">
      <h2 id="preferences-heading" className="text-lg font-bold text-[#10243D]">Preferences</h2>
      <p className="text-sm text-[#64748B] mt-1 mb-5">Stored only in this browser; no account or server data is changed.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="motion-preference" className={labelClass}>Interface motion</label>
          <select id="motion-preference" className={inputClass} value={motion} onChange={(e) => updateMotion(e.target.value as MotionPreference)}>
            <option value="system">System preference</option>
            <option value="reduce">Reduce motion</option>
            <option value="full">Full motion</option>
          </select>
        </div>
        <div>
          <label htmlFor="density-preference" className={labelClass}>Display density</label>
          <select id="density-preference" className={inputClass} value={density} onChange={(e) => updateDensity(e.target.value as DensityPreference)}>
            <option value="comfortable">Comfortable</option>
            <option value="compact">Compact</option>
          </select>
        </div>
      </div>
      {saved && <p className="text-sm text-[#087F75] mt-3" role="status">{saved}</p>}
    </section>
  )
}
