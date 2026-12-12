import { useParams } from 'react-router-dom'
import { useState } from 'react'

export default function FilterSelection() {
  const { code } = useParams()
  const [selectedFilter, setSelectedFilter] = useState('filter-vintage')

  const filters = [
    { id: 'filter-original', label: 'Original', icon: null },
    { id: 'filter-bw', label: 'Black & White', icon: null },
    { id: 'filter-warm', label: 'Warm', icon: null },
    { id: 'filter-cool', label: 'Cool', icon: null },
    { id: 'filter-vintage', label: 'Vintage Film', icon: null },
    { id: 'filter-glow', label: 'Soft Glow', icon: null },
    { id: 'filter-hd', label: 'HD Enhance', icon: null },
  ]

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface font-body film-grain antialiased">
      <div className="min-h-[884px] max-w-md mx-auto px-md py-md flex flex-col justify-between gap-md" data-stitch-vh="min-h-[884px]===min-h-screen">
        <header className="flex items-center justify-between gap-sm">
          <span className="font-headline text-headline-md text-light-on-surface" data-design-text-token="headline-md">Pillowfort ♡</span>
          <span className="font-mono text-label-sm text-light-on-surface-variant" data-design-text-token="label-sm">Room: {code?.toUpperCase()}</span>
        </header>

        <main className="flex flex-col items-center gap-md">
          <div className="w-full rounded-2xl bg-cream-paper p-md border border-light-outline-variant strip-shadow flex flex-col gap-sm">
            <div className="flex items-center justify-between text-light-on-surface-variant">
              <span className="font-mono text-label-sm tabular-nums" data-design-text-token="label-sm">DEC 05, 2026 · 21:32</span>
              <span className="font-mono text-label-sm text-light-primary" data-design-text-token="label-sm">♡</span>
            </div>

            <div className="grid grid-cols-1 gap-sm">
              <div className="grid grid-cols-2 gap-xs rounded-md overflow-hidden bg-light-surface-container p-xs">
                <img src="https://lh3.googleusercontent.com/aida/ALJJyrC6PwOkDH47LNQsK83SkmvjaDOW0sY37-qx5y0dW8oApmRupRrX4aq1mAIOmu1bdRdsCW1P3psb7pJcgRkLQrTk1FnjR9TdwYF8GMeCaxI3CIKl2P-YimRvcyzvuMQ2C4Co-U6bDC1wOojoSB2DXHizoqNcou7ALlaRQg9EnPpYGeGL21R4kEt_YWVC4uxzI38Mpeu0d0Jvhsm3ZtzW0rXX7cfbGPm7HSmlJQ4cWKGMMB-fJHg" alt="Pose 1 Maya" className={`strip-photo w-full h-24 object-cover rounded-sm ${selectedFilter}`} />
                <img src="https://lh3.googleusercontent.com/aida/ALJJyrDK4Cpj1S7TpXWOOfx_aUw_HuEvnp7B9iK171qWwKqXaZV4glxsl9NaNjF9Sun8gmvO1tnxN8KB-3XXHX3nAfyD9mfG9YEqt2dGqzYyBJ0e02rgTEU9jdJzZpNrE8JFS_LuY5Ak8yigUscQ0u0RUELKGZt8y-hR9zlt-3gncoZIa-6gWsFlbsLiJZ17WxkClMlNra_EMM6P2AhiXiC9pi86U0Mn3eMv18HE_BFgjdYpJnTVAAs" alt="Pose 1 Noah" className={`strip-photo w-full h-24 object-cover rounded-sm ${selectedFilter}`} />
              </div>
              <div className="grid grid-cols-2 gap-xs rounded-md overflow-hidden bg-light-surface-container p-xs">
                <img src="https://lh3.googleusercontent.com/aida/ALJJyrAVpZT1ggCElSs-KSzjpMmy9O7j2U0A9uNePN4xlo98XOje7jDJKY8TS4vW8DkqKwLJgU0Bbpr31qgL16tVHxLG548dwu0OGJg6RQ9C4lTF4eBkhdzSKtil1s-j94qWE0vhuqPzaQ1paOc4e9kmP2iOQAbPv-Azy1Yf2Bn6xmyREwGw9p6Den2-mrzAsJa3kEBLNKnmzjOm1ihw4SA1ZS7QY6cH4hqK8Yh_tl3G7my4nIHQlvM" alt="Pose 2 Maya hand heart" className={`strip-photo w-full h-24 object-cover rounded-sm ${selectedFilter}`} />
                <img src="https://lh3.googleusercontent.com/aida/ALJJyrCBaksZZMlNyGyViTWVVqI8NHDDD5QYzu6peDwcCWwq5KOltMtX9GdWsrTnitKQC7HOIz75FKPCGk_xjaTek0JykNdRR9KS8h9rJwav6w-SAiJy28ihV-ImRdVzlcpBmgBZmYyc7qsEmgTLG__1r_AvnRIFlTp9esXysSzQwWPQ9R_ztZ587c8P0EAmDkbjyggGXuHporPs9J4MbXoBioBz66WlDjw8PB2XheTR_1NZKJwdFQJXJ_Zo" alt="Pose 2 Noah hand heart" className={`strip-photo w-full h-24 object-cover rounded-sm ${selectedFilter}`} />
              </div>
              <div className="rounded-md overflow-hidden bg-light-surface-container p-xs">
                <img src="https://lh3.googleusercontent.com/aida/ALJJyrCORc6DIbkXL6z-Mffod-yGjQYbi34JgC4nHqSBPpmJ9IqONtXcTW95KL4EymTrsUCs3EW9mTzPz4AisDLYpfw1veQtqM1oIaiyAKedODCEo8EIKhuh8_fxhEx73cexLPI4J8Tzy9LnrKP6hJwFfVbYrtBZ0HXNVVooos8UpWR0aHh2aVmbd3lMDGmEUEDkkyMiin-DOaCxsEnu8v-Vo5EnhlgDOynurTNEnchChk8aOt7aVhp3" alt="Pose 3 funny face" className={`strip-photo w-full h-24 object-cover rounded-sm ${selectedFilter}`} />
              </div>
              <div className="rounded-md overflow-hidden bg-light-surface-container p-xs">
                <img src="https://lh3.googleusercontent.com/aida/ALJJyrDVZFReR35xM-K0lN2ABmIAjHjd1rxrinZdB_ep8qY_uHN_uKlXLMq_ZZwAjnkuxn1OhsEVNhGUMLOKeV6-YmCAoYpodk491-a5wenaA_C_h8OuliytaDCZZaRemUJPmOggVEcBHpSacKEt0Sx2vf7_V6-qdC-Indv2drcfDP79yuyUWBGonlYLfKshxKhWDZ-jwlKER0cDuw7mWtRG9ClGD9LwNLU9YKJYuGLSOTA--C-Rdsk" alt="Pose 4 sending a kiss" className={`strip-photo w-full h-24 object-cover rounded-sm ${selectedFilter}`} />
              </div>
            </div>

            <div className="pt-xs flex flex-col items-center gap-xs text-center">
              <p className="font-headline text-title-md italic text-light-on-surface" data-design-text-token="title-md">Two cities, one memory ♡</p>
              <p className="font-body text-label-sm text-light-on-surface-variant" data-design-text-token="label-sm">"Counting down the days till Seoul"</p>
              <span className="font-mono text-label-sm text-light-on-surface-variant pt-xs" data-design-text-token="label-sm">MAYA &amp; NOAH · PILLOWFORT</span>
            </div>
          </div>

          {/* Filter Selector Strip */}
          <div className="w-full flex items-center gap-xs overflow-x-auto py-xs" aria-label="Photo strip filters">
            {filters.map(filter => (
              <button
                key={filter.id}
                type="button"
                data-filter={filter.id}
                onClick={() => setSelectedFilter(filter.id)}
                className={`s-filter-chip shrink-0 px-md py-xs rounded-full font-label text-label-sm ${
                  selectedFilter === filter.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant'
                }`}
                aria-pressed={selectedFilter === filter.id}
                data-design-text-token="label-sm"
              >
                {filter.label}
              </button>
            ))}
          </div>
        </main>

        {/* Export & Print Actions */}
        <footer className="flex flex-col gap-sm pt-xs">
          <button type="button" className="w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container active:scale-95 transition-transform duration-shutter-tap">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">download</span>
            <span className="font-label text-label-lg" data-design-text-token="label-lg">Download photo strip (HD)</span>
          </button>

          <div className="grid grid-cols-2 gap-sm">
            <button type="button" className="inline-flex items-center justify-center gap-xs px-md py-sm rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">photo_library</span>
              <span className="font-label text-label-sm" data-design-text-token="label-sm">Save 4 photos</span>
            </button>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center gap-xs px-md py-sm rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">print</span>
              <span className="font-label text-label-sm" data-design-text-token="label-sm">Print layout</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}