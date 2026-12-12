import { useParams } from 'react-router-dom'
import { useState } from 'react'

export default function FinalPhotoStrip() {
  const { code: _code } = useParams()
  const [paperBackground, setPaperBackground] = useState<'cream' | 'blush'>('cream')
  const [selectedFilter, setSelectedFilter] = useState('filter-vintage')

  const filters = [
    { id: 'filter-original', label: 'Original' },
    { id: 'filter-bw', label: 'B&W' },
    { id: 'filter-warm', label: 'Warm' },
    { id: 'filter-cool', label: 'Cool' },
    { id: 'filter-vintage', label: 'Vintage Film' },
    { id: 'filter-glow', label: 'Soft Glow' },
    { id: 'filter-hd', label: 'HD Enhance' },
  ]

  return (
    <div className="min-h-[884px] max-w-md mx-auto px-md py-md flex flex-col gap-md bg-light-surface text-light-on-surface font-body antialiased" data-stitch-vh="min-h-[884px]===min-h-screen">
      {/* Top Header */}
      <header className="flex items-center justify-between gap-sm">
        <button type="button" aria-label="Retake entire session" className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface">
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">refresh</span>
          <span className="font-label text-label-sm" data-design-text-token="label-sm">Retake</span>
        </button>

        <span className="font-headline text-title-lg text-light-on-surface" data-design-text-token="title-lg">Your keepsake</span>

        <button type="button" aria-label="Share photo strip" className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">ios_share</span>
        </button>
      </header>

      {/* Classic Vertical 4-Frame Photo Strip */}
      <main className="flex flex-col items-center gap-md">
        <article id="photo-strip-card" className={`w-72 rounded-xl p-md border border-light-outline-variant strip-shadow flex flex-col gap-sm ${paperBackground === 'cream' ? 'bg-cream-paper' : 'bg-blush-ribbon'}`}>
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-mono text-label-sm tabular-nums" data-design-text-token="label-sm">DEC 05, 2026 · 21:32</span>
            <span className="font-mono text-label-sm text-light-primary" data-design-text-token="label-sm">♡</span>
          </div>

          {/* 4 Photo Frames */}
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

          {/* Strip Caption & Branding */}
          <div className="pt-xs flex flex-col items-center gap-xs text-center">
            <p className="font-headline text-title-md italic text-light-on-surface" data-design-text-token="title-md">Two cities, one memory ♡</p>
            <p className="font-body text-label-sm text-light-on-surface-variant" data-design-text-token="label-sm">"Counting down the days till Seoul"</p>
            <span className="font-mono text-label-sm text-light-on-surface-variant pt-xs" data-design-text-token="label-sm">MAYA &amp; NOAH · PILLOWFORT</span>
          </div>
        </article>

        {/* Paper Background Toggle (Cream vs Pastel Pink) */}
        <div className="flex items-center gap-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant" data-design-text-token="label-sm">Paper:</span>
          <button
            id="paper-cream"
            type="button"
            onClick={() => setPaperBackground('cream')}
            className={`px-md py-xs rounded-full font-label text-label-sm ${paperBackground === 'cream' ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant'}`}
            data-design-text-token="label-sm"
          >
            Warm Cream
          </button>
          <button
            id="paper-pink"
            type="button"
            onClick={() => setPaperBackground('blush')}
            className={`px-md py-xs rounded-full font-label text-label-sm ${paperBackground === 'blush' ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant'}`}
            data-design-text-token="label-sm"
          >
            Pastel Pink
          </button>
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
        {/* COMPONENT: button-with-icon */}
        <button data-component-id="button-with-icon" data-component-type="button" data-component-variant="with-icon" type="button" className="w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container active:scale-95 transition-transform duration-shutter-tap">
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
  )
}