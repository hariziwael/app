import { Link } from 'react-router-dom'

export default function LandingPage() {
  return (
    <div className="min-h-[1024px] flex flex-col bg-light-surface text-light-on-surface font-body film-grain antialiased">
      <div className="min-h-[1024px] flex flex-col" data-stitch-vh="min-h-[1024px]===min-h-screen">
        {/* Top Navigation */}
        <header className="w-full max-w-6xl mx-auto px-lg py-lg flex items-center justify-between gap-md">
          <Link to="/" className="inline-flex items-center gap-sm text-light-on-surface">
            <span className="font-headline text-headline-md tracking-tight" data-design-text-token="headline-md">Pillowfort</span>
            <span className="text-light-primary text-title-lg" aria-hidden="true">♡</span>
          </Link>

          <nav className="hidden md:flex items-center gap-xl">
            <a href="#how-it-works" className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-shutter-tap" data-design-text-token="label-lg">How it works</a>
            <a href="#filters" className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-shutter-tap" data-design-text-token="label-lg">Film filters</a>
            <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">music_note</span>
              <span className="font-label text-label-sm" data-design-text-token="label-sm">1 song · 4 poses</span>
            </span>
          </nav>

          <div className="flex items-center gap-sm">
            {/* COMPONENT: button-secondary */}
            <Link to="/create" className="inline-flex items-center justify-center gap-sm px-lg py-md rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:bg-light-surface-variant active:scale-95 transition-transform duration-shutter-tap ease-shutter-tap" data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary">
              <span className="font-label text-label-lg" data-design-text-token="label-lg">Join your person</span>
            </Link>
          </div>
        </header>

        {/* Hero Section */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-lg pt-lg pb-3xl flex flex-col gap-3xl">
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-2xl items-center">
            {/* Left Editorial Copy */}
            <div className="lg:col-span-7 flex flex-col items-start gap-lg">
              <div className="inline-flex items-center gap-sm px-md py-xs rounded-full bg-light-surface-container-low border border-light-outline-variant">
                <svg className="w-4 h-4 text-light-primary" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z"></path>
                </svg>
                <span className="font-mono text-mono-md text-light-on-surface-variant" data-design-text-token="mono-md">4 POSES · 1 SONG · 2 CITIES · 1 MEMORY</span>
              </div>

              {/* COMPONENT: typography-display */}
              <h1 data-component-id="typography-display" data-component-type="typography" data-component-variant="display" data-design-text-token="display-lg" className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">A little photobooth, a little closer.</h1>

              {/* COMPONENT: typography-body */}
              <p data-component-id="typography-body" data-component-type="typography" data-component-variant="body" data-design-text-token="body-lg" className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">Different cities. Same moment. One photo together. Open your front camera from miles away, listen to the same song, and capture four synchronized vintage frames in real time.</p>

              <div className="flex flex-wrap items-center gap-md pt-xs">
                {/* COMPONENT: button-primary */}
                <Link to="/create" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" className="inline-flex items-center justify-center gap-sm px-xl py-md rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container active:scale-95 transition-transform duration-shutter-tap ease-shutter-tap">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">photo_camera</span>
                  <span className="font-label text-label-lg" data-design-text-token="label-lg">Start a photobooth</span>
                </Link>

                {/* COMPONENT: button-secondary */}
                <Link to="/join" data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary" className="inline-flex items-center justify-center gap-sm px-lg py-md rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:bg-light-surface-variant active:scale-95 transition-transform duration-shutter-tap ease-shutter-tap">
                  <span className="font-label text-label-lg" data-design-text-token="label-lg">Join your person</span>
                </Link>
              </div>

              <div className="flex items-center gap-md pt-sm text-light-on-surface-variant">
                <span className="inline-flex items-center gap-xs font-label text-label-sm" data-design-text-token="label-sm">
                  <span className="material-symbols-outlined text-body-md text-light-primary" aria-hidden="true">lock</span>
                  Private room links
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-xs font-label text-label-sm" data-design-text-token="label-sm">
                  <span className="material-symbols-outlined text-body-md text-light-primary" aria-hidden="true">devices</span>
                  Works on iPhone, Android &amp; Desktop
                </span>
              </div>
            </div>

            {/* Right Vintage Photo Strip Preview */}
            <div className="lg:col-span-5 flex justify-center relative">
              <div className="relative flex items-center justify-center">
                {/* Soft pastel backdrop card */}
                <div className="w-80 bg-blush-ribbon rounded-2xl p-md border border-light-outline-variant soft-shadow rotate-2">
                  <div className="bg-cream-paper rounded-xl p-md border border-light-outline-variant flex flex-col gap-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums" data-design-text-token="mono-md">TOKYO ↔ LONDON</span>
                      <span className="font-mono text-mono-md text-light-primary tabular-nums" data-design-text-token="mono-md">DEC 05</span>
                    </div>

                    {/* 4-frame strip preview */}
                    <div className="grid grid-cols-1 gap-sm">
                      <div className="grid grid-cols-2 gap-xs rounded-md overflow-hidden bg-light-surface-container p-xs">
                        <img src="https://lh3.googleusercontent.com/aida/ALJJyrC6PwOkDH47LNQsK83SkmvjaDOW0sY37-qx5y0dW8oApmRupRrX4aq1mAIOmu1bdRdsCW1P3psb7pJcgRkLQrTk1FnjR9TdwYF8GMeCaxI3CIKl2P-YimRvcyzvuMQ2C4Co-U6bDC1wOojoSB2DXHizoqNcou7ALlaRQg9EnPpYGeGL21R4kEt_YWVC4uxzI38Mpeu0d0Jvhsm3ZtzW0rXX7cfbGPm7HSmlJQ4cWKGMMB-fJHg" alt="Maya smiling in Tokyo" className="w-full h-24 object-cover rounded-sm" />
                        <img src="https://lh3.googleusercontent.com/aida/ALJJyrDK4Cpj1S7TpXWOOfx_aUw_HuEvnp7B9iK171qWwKqXaZV4glxsl9NaNjF9Sun8gmvO1tnxN8KB-3XXHX3nAfyD9mfG9YEqt2dGqzYyBJ0e02rgTEU9jdJzZpNrE8JFS_LuY5Ak8yigUscQ0u0RUELKGZt8y-hR9zlt-3gncoZIa-6gWsFlbsLiJZ17WxkClMlNra_EMM6P2AhiXiC9pi86U0Mn3eMv18HE_BFgjdYpJnTVAAs" alt="Noah smiling in London" className="w-full h-24 object-cover rounded-sm" />
                      </div>
                      <div className="grid grid-cols-2 gap-xs rounded-md overflow-hidden bg-light-surface-container p-xs">
                        <img src="https://lh3.googleusercontent.com/aida/ALJJyrAVpZT1ggCElSs-KSzjpMmy9O7j2U0A9uNePN4xlo98XOje7jDJKY8TS4vW8DkqKwLJgU0Bbpr31qgL16tVHxLG548dwu0OGJg6RQ9C4lTF4eBkhdzSKtil1s-j94qWE0vhuqPzaQ1paOc4e9kmP2iOQAbPv-Azy1Yf2Bn6xmyREwGw9p6Den2-mrzAsJa3kEBLNKnmzjOm1ihw4SA1ZS7QY6cH4hqK8Yh_tl3G7my4nIHQlvM" alt="Maya making a hand heart" className="w-full h-24 object-cover rounded-sm" />
                        <img src="https://lh3.googleusercontent.com/aida/ALJJyrCBaksZZMlNyGyViTWVVqI8NHDDD5QYzu6peDwcCWwq5KOltMtX9GdWsrTnitKQC7HOIz75FKPCGk_xjaTek0JykNdRR9KS8h9rJwav6w-SAiJy28ihV-ImRdVzlcpBmgBZmYyc7qsEmgTLG__1r_AvnRIFlTp9esXysSzQwWPQ9R_ztZ587c8P0EAmDkbjyggGXuHporPs9J4MbXoBioBz66WlDjw8PB2XheTR_1NZKJwdFQJXJ_Zo" alt="Noah making a hand heart" className="w-full h-24 object-cover rounded-sm" />
                      </div>
                      <div className="rounded-md overflow-hidden bg-light-surface-container p-xs">
                        <img src="https://lh3.googleusercontent.com/aida/ALJJyrCORc6DIbkXL6z-Mffod-yGjQYbi34JgC4nHqSBPpmJ9IqONtXcTW95KL4EymTrsUCs3EW9mTzPz4AisDLYpfw1veQtqM1oIaiyAKedODCEo8EIKhuh8_fxhEx73cexLPI4J8Tzy9LnrKP6hJwFfVbYrtBZ0HXNVVooos8UpWR0aHh2aVmbd3lMDGmEUEDkkyMiin-DOaCxsEnu8v-Vo5EnhlgDOynurTNEnchChk8aOt7aVhp3" alt="Couple making playful funny faces" className="w-full h-24 object-cover rounded-sm" />
                      </div>
                      <div className="rounded-md overflow-hidden bg-light-surface-container p-xs">
                        <img src="https://lh3.googleusercontent.com/aida/ALJJyrDVZFReR35xM-K0lN2ABmIAjHjd1rxrinZdB_ep8qY_uHN_uKlXLMq_ZZwAjnkuxn1OhsEVNhGUMLOKeV6-YmCAoYpodk491-a5wenaA_C_h8OuliytaDCZZaRemUJPmOggVEcBHpSacKEt0Sx2vf7_V6-qdC-Indv2drcfDP79yuyUWBGonlYLfKshxKhWDZ-jwlKER0cDuw7mWtRG9ClGD9LwNLU9YKJYuGLSOTA--C-Rdsk" alt="Couple blowing kisses to camera" className="w-full h-24 object-cover rounded-sm" />
                      </div>
                    </div>

                    <div className="pt-xs flex flex-col items-center gap-xs text-center">
                      <p className="font-headline text-title-md italic text-light-on-surface" data-design-text-token="title-md">Two cities, one memory ♡</p>
                      <span className="font-mono text-mono-md text-light-on-surface-variant" data-design-text-token="mono-md">MAYA &amp; NOAH · PILLOWFORT</span>
                    </div>
                  </div>
                </div>

                {/* Floating Music Pill */}
                <div className="absolute -bottom-4 -left-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-full px-md py-sm soft-shadow flex items-center gap-sm">
                  <span className="w-8 h-8 rounded-full bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center">
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">music_note</span>
                  </span>
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm text-light-on-surface" data-design-text-token="label-sm">Now playing together</span>
                    <span className="font-body text-label-sm text-light-on-surface-variant" data-design-text-token="label-sm">Laufey — From The Start</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* How It Works Section */}
          <section id="how-it-works" className="flex flex-col gap-lg">
            <div className="flex flex-col gap-xs max-w-xl">
              <span className="font-mono text-mono-md text-light-primary" data-design-text-token="mono-md">HOW IT WORKS</span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance" data-design-text-token="headline-lg">Five quiet steps to your shared strip.</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-md items-stretch">
              <article className="h-full rounded-xl bg-light-surface-container-lowest p-md border border-light-outline-variant flex flex-col gap-sm">
                <span className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center font-mono text-mono-md tabular-nums" data-design-text-token="mono-md">1</span>
                <h3 className="font-label text-label-lg text-light-on-surface" data-design-text-token="label-lg">Create a private room</h3>
                <p className="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">Open a cozy, invite-only booth with a unique room code.</p>
              </article>

              <article className="h-full rounded-xl bg-light-surface-container-lowest p-md border border-light-outline-variant flex flex-col gap-sm">
                <span className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center font-mono text-mono-md tabular-nums" data-design-text-token="mono-md">2</span>
                <h3 className="font-label text-label-lg text-light-on-surface" data-design-text-token="label-lg">Invite your favorite person</h3>
                <p className="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">Send the link across time zones and wait together in the lobby.</p>
              </article>

              <article className="h-full rounded-xl bg-light-surface-container-lowest p-md border border-light-outline-variant flex flex-col gap-sm">
                <span className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center font-mono text-mono-md tabular-nums" data-design-text-token="mono-md">3</span>
                <h3 className="font-label text-label-lg text-light-on-surface" data-design-text-token="label-lg">Connect both cameras</h3>
                <p className="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">Turn on your front cameras and press play on your session song.</p>
              </article>

              <article className="h-full rounded-xl bg-light-surface-container-lowest p-md border border-light-outline-variant flex flex-col gap-sm">
                <span className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center font-mono text-mono-md tabular-nums" data-design-text-token="mono-md">4</span>
                <h3 className="font-label text-label-lg text-light-on-surface" data-design-text-token="label-lg">Take 4 synced pictures</h3>
                <p className="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">Follow the guided poses with a synchronized 3-2-1 countdown.</p>
              </article>

              <article className="h-full rounded-xl bg-light-surface-container-lowest p-md border border-light-outline-variant flex flex-col gap-sm">
                <span className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center font-mono text-mono-md tabular-nums" data-design-text-token="mono-md">5</span>
                <h3 className="font-label text-label-lg text-light-on-surface" data-design-text-token="label-lg">Download memories</h3>
                <p className="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">Pick a vintage film filter, save your photo strip, or print it out.</p>
              </article>
            </div>
          </section>

          {/* Film Filters Preview */}
          <section id="filters" className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-lg">
            <div className="flex flex-col gap-xs max-w-lg">
              <h2 className="font-headline text-headline-md text-light-on-surface" data-design-text-token="headline-md">Seven film-inspired looks, ready for your strip.</h2>
              <p className="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">Switch between Original, Black &amp; White, Warm, Cool, Vintage Film, Soft Glow, and HD Enhance before saving.</p>
            </div>
            <div className="flex flex-wrap gap-sm">
              <span className="px-md py-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-sm" data-design-text-token="label-sm">Vintage Film</span>
              <span className="px-md py-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">Warm Filter</span>
              <span className="px-md py-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">Soft Glow</span>
              <span className="px-md py-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">Black &amp; White</span>
              <span className="px-md py-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">Cool Filter</span>
              <span className="px-md py-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">HD Enhance</span>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="w-full max-w-6xl mx-auto px-lg py-lg border-t border-light-outline-variant flex flex-col sm:flex-row items-center justify-between gap-md text-light-on-surface-variant">
          <span className="font-headline text-title-md text-light-on-surface" data-design-text-token="title-md">Pillowfort ♡</span>
          <span className="font-body text-body-md" data-design-text-token="body-md">Two cities, one memory. Private by design.</span>
        </footer>
      </div>
    </div>
  )
}