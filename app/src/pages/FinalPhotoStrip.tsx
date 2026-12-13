import { useParams, useNavigate } from 'react-router-dom'
import { useState, useEffect, useCallback } from 'react'

export default function FinalPhotoStrip() {
  const { code } = useParams()
  const navigate = useNavigate()

  // Get stored room info
  const roomCode = code?.toUpperCase() || localStorage.getItem('currentRoomCode') || ''
  const participantToken = localStorage.getItem('currentParticipantToken') || ''

  // Local state
  const [paperBackground, setPaperBackground] = useState<'cream' | 'blush'>('cream')
  const [selectedFilter, setSelectedFilter] = useState('filter-vintage')
  const [myPhotos, setMyPhotos] = useState<string[]>([])
  const [partnerPhotos, setPartnerPhotos] = useState<string[]>([])
  const [isDownloading, setIsDownloading] = useState(false)

  const filters = [
    { id: 'filter-original', label: 'Original' },
    { id: 'filter-bw', label: 'B&W' },
    { id: 'filter-warm', label: 'Warm' },
    { id: 'filter-cool', label: 'Cool' },
    { id: 'filter-vintage', label: 'Vintage Film' },
    { id: 'filter-glow', label: 'Soft Glow' },
    { id: 'filter-hd', label: 'HD Enhance' },
  ]

  // Load photos from sessionStorage when component mounts
  useEffect(() => {
    const storedMyPhotos = sessionStorage.getItem(`pillowfort-my-photos-${roomCode}`);
    const storedPartnerPhotos = sessionStorage.getItem(`pillowfort-partner-photos-${roomCode}`);

    if (storedMyPhotos) {
      setMyPhotos(JSON.parse(storedMyPhotos));
    }
    if (storedPartnerPhotos) {
      setPartnerPhotos(JSON.parse(storedPartnerPhotos));
    }
  }, [roomCode]);

  // CSS filter mapping
  const filterToCSS = {
    'filter-original': 'none',
    'filter-bw': 'grayscale(100%)',
    'filter-warm': 'sepia(30%) brightness(110%)',
    'filter-cool': 'hue-rotate(180deg) brightness(95%)',
    'filter-vintage': 'sepia(40%) contrast(110%) brightness(95%)',
    'filter-glow': 'brightness(115%) contrast(90%) saturate(120%)',
    'filter-hd': 'contrast(120%) brightness(105%)',
  }

  // Generate photo strip canvas and download
  const downloadPhotoStrip = useCallback(async () => {
    if (isDownloading) return;
    setIsDownloading(true);

    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) throw new Error('Canvas context not available');

      // High resolution for HD download (4 frames * 800px each + padding)
      const frameWidth = 800;
      const frameHeight = 800;
      const padding = 40;
      const gap = 20;
      const headerHeight = 80;
      const footerHeight = 120;

      canvas.width = frameWidth + padding * 2;
      canvas.height = headerHeight + (frameHeight + gap) * 4 + footerHeight + padding * 2;

      // Background
      ctx.fillStyle = paperBackground === 'cream' ? '#FFF8E7' : '#FCE4EC';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Apply filter to context
      const cssFilter = filterToCSS[selectedFilter as keyof typeof filterToCSS] || 'none';
      ctx.filter = cssFilter;

      // Draw header
      ctx.fillStyle = paperBackground === 'cream' ? '#5D4E37' : '#C62828';
      ctx.font = 'bold 24px "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.fillText(new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' · ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), canvas.width / 2, padding + 30);
      ctx.font = '24px Arial';
      ctx.fillText('♡', canvas.width / 2, padding + 60);

      // Draw 4 photo frames
      const photoPairs = [
        { my: myPhotos[0], partner: partnerPhotos[0] },
        { my: myPhotos[1], partner: partnerPhotos[1] },
        { my: myPhotos[2], partner: partnerPhotos[2] },
        { my: myPhotos[3], partner: partnerPhotos[3] },
      ];

      for (let index = 0; index < photoPairs.length; index++) {
        const pair = photoPairs[index];
        const y = headerHeight + padding + index * (frameHeight + gap);
        const x = padding;

        // Draw frame background
        ctx.fillStyle = paperBackground === 'cream' ? '#F5F0E1' : '#F8BBD0';
        ctx.fillRect(x, y, frameWidth, frameHeight);

        // Draw photos
        if (pair.my && pair.partner) {
          // Two photos side by side
          const img1 = new Image();
          img1.src = pair.my;
          const img2 = new Image();
          img2.src = pair.partner;

          await Promise.all([
            new Promise(resolve => img1.onload = resolve),
            new Promise(resolve => img2.onload = resolve),
          ]);

          ctx.drawImage(img1, x, y, frameWidth / 2, frameHeight);
          ctx.drawImage(img2, x + frameWidth / 2, y, frameWidth / 2, frameHeight);
        } else if (pair.my) {
          // Only my photo
          const img = new Image();
          img.src = pair.my;
          await new Promise(resolve => img.onload = resolve);
          ctx.drawImage(img, x, y, frameWidth, frameHeight);
        } else if (pair.partner) {
          // Only partner photo
          const img = new Image();
          img.src = pair.partner;
          await new Promise(resolve => img.onload = resolve);
          ctx.drawImage(img, x, y, frameWidth, frameHeight);
        } else {
          // Placeholder
          ctx.fillStyle = '#CCCCCC';
          ctx.fillRect(x, y, frameWidth, frameHeight);
          ctx.fillStyle = '#999999';
          ctx.font = '24px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(`Pose ${index + 1}`, x + frameWidth / 2, y + frameHeight / 2);
        }
      }

      // Draw footer
      const footerY = headerHeight + (frameHeight + gap) * 4 + padding;
      ctx.filter = 'none';
      ctx.fillStyle = paperBackground === 'cream' ? '#5D4E37' : '#C62828';
      ctx.font = 'italic 28px "Georgia", serif';
      ctx.textAlign = 'center';
      ctx.fillText('Two cities, one memory ♡', canvas.width / 2, footerY + 30);
      ctx.font = '18px Arial';
      ctx.fillStyle = '#666666';
      ctx.fillText('"Counting down the days"', canvas.width / 2, footerY + 60);
      ctx.font = '14px "Courier New", monospace';
      ctx.fillStyle = '#888888';
      ctx.fillText(`${localStorage.getItem('pillowfort-display-name') || 'YOU'} & PARTNER · PILLOWFORT`, canvas.width / 2, footerY + 85);

      // Download
      const link = document.createElement('a');
      link.download = `pillowfort-${roomCode}-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();

    } catch (err) {
      console.error('Failed to generate photo strip:', err);
      alert('Failed to generate photo strip. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  }, [myPhotos, partnerPhotos, paperBackground, selectedFilter, roomCode]);

  // Print layout
  const printLayout = useCallback(() => {
    window.print();
  }, []);

  // Save individual photos
  const saveIndividualPhotos = useCallback(() => {
    const allPhotos = [...myPhotos, ...partnerPhotos].filter(Boolean);
    allPhotos.forEach((photo, index) => {
      const link = document.createElement('a');
      link.download = `pillowfort-${roomCode}-pose${Math.floor(index / 2) + 1}-${index % 2 === 0 ? 'me' : 'partner'}.jpg`;
      link.href = photo;
      link.click();
    });
  }, [myPhotos, partnerPhotos, roomCode]);

  if (!roomCode || !participantToken) {
    return (
      <div className="min-h-screen bg-light-surface flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-8 shadow-soft text-center">
          <div className="inline-flex items-center gap-sm text-light-on-surface mb-6">
            <span className="font-headline text-headline-md" data-design-text-token="headline-md">Pillowfort</span>
            <span className="text-light-primary text-title-lg" aria-hidden="true">♡</span>
          </div>
          <h1 className="font-headline text-headline-lg text-light-on-surface mb-2" data-design-text-token="headline-lg">Session expired</h1>
          <p className="text-light-on-surface-variant mb-6">Please create or join a room again.</p>
          <button onClick={() => navigate('/')} className="w-full px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-soft hover:bg-light-primary-container active:scale-95 transition-transform duration-shutter-tap">
            Go to home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[884px] max-w-md mx-auto px-md py-md flex flex-col gap-md bg-light-surface text-light-on-surface font-body antialiased" data-stitch-vh="min-h-[884px]===min-h-screen">
      {/* Top Header */}
      <header className="flex items-center justify-between gap-sm">
        <button type="button" aria-label="Retake entire session" className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface" onClick={() => {
          sessionStorage.removeItem(`pillowfort-my-photos-${roomCode}`);
          sessionStorage.removeItem(`pillowfort-partner-photos-${roomCode}`);
          navigate('/');
        }}>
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
            <span className="font-mono text-label-sm tabular-nums" data-design-text-token="label-sm">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
            <span className="font-mono text-label-sm text-light-primary" data-design-text-token="label-sm">♡</span>
          </div>

          {/* 4 Photo Frames */}
          <div className="grid grid-cols-1 gap-sm">
            {[0, 1, 2, 3].map(poseIndex => {
              const myPhoto = myPhotos[poseIndex];
              const partnerPhoto = partnerPhotos[poseIndex];
              const hasAnyPhoto = myPhoto || partnerPhoto;

              if (poseIndex < 2) {
                // First two poses: side by side
                return (
                  <div key={poseIndex} className="grid grid-cols-2 gap-xs rounded-md overflow-hidden bg-light-surface-container p-xs">
                    <div className="relative aspect-square rounded-sm overflow-hidden bg-light-surface-container-high">
                      {myPhoto ? (
                        <img src={myPhoto} alt={`Pose ${poseIndex + 1} You`} className={`strip-photo w-full h-24 object-cover rounded-sm ${selectedFilter}`} />
                      ) : (
                        <div className="w-full h-24 flex items-center justify-center bg-light-surface-container-high">
                          <span className="material-symbols-outlined text-light-on-surface-variant">photo_camera</span>
                        </div>
                      )}
                    </div>
                    <div className="relative aspect-square rounded-sm overflow-hidden bg-light-surface-container-high">
                      {partnerPhoto ? (
                        <img src={partnerPhoto} alt={`Pose ${poseIndex + 1} Partner`} className={`strip-photo w-full h-24 object-cover rounded-sm ${selectedFilter}`} />
                      ) : (
                        <div className="w-full h-24 flex items-center justify-center bg-light-surface-container-high">
                          <span className="material-symbols-outlined text-light-on-surface-variant">person_outline</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              } else {
                // Last two poses: single full width
                return (
                  <div key={poseIndex} className="rounded-md overflow-hidden bg-light-surface-container p-xs">
                    <div className="relative aspect-[4/3] rounded-sm overflow-hidden bg-light-surface-container-high">
                      {hasAnyPhoto ? (
                        myPhoto ? (
                          <img src={myPhoto} alt={`Pose ${poseIndex + 1} You`} className={`strip-photo w-full h-24 object-cover rounded-sm ${selectedFilter}`} />
                        ) : (
                          <img src={partnerPhoto} alt={`Pose ${poseIndex + 1} Partner`} className={`strip-photo w-full h-24 object-cover rounded-sm ${selectedFilter}`} />
                        )
                      ) : (
                        <div className="w-full h-24 flex items-center justify-center bg-light-surface-container-high">
                          <span className="material-symbols-outlined text-light-on-surface-variant">photo_camera</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }
            })}
          </div>

          {/* Strip Caption & Branding */}
          <div className="pt-xs flex flex-col items-center gap-xs text-center">
            <p className="font-headline text-title-md italic text-light-on-surface" data-design-text-token="title-md">Two cities, one memory ♡</p>
            <p className="font-body text-label-sm text-light-on-surface-variant" data-design-text-token="label-sm">"Counting down the days"</p>
            <span className="font-mono text-label-sm text-light-on-surface-variant pt-xs" data-design-text-token="label-sm">{localStorage.getItem('pillowfort-display-name') || 'YOU'} &amp; PARTNER · PILLOWFORT</span>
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
        <button data-component-id="button-with-icon" data-component-type="button" data-component-variant="with-icon" type="button" onClick={downloadPhotoStrip} disabled={isDownloading} className="w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container active:scale-95 transition-transform duration-shutter-tap disabled:opacity-50">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">{isDownloading ? 'hourglass_empty' : 'download'}</span>
          <span className="font-label text-label-lg" data-design-text-token="label-lg">{isDownloading ? 'Generating...' : 'Download photo strip (HD)'}</span>
        </button>

        <div className="grid grid-cols-2 gap-sm">
          <button type="button" onClick={saveIndividualPhotos} className="inline-flex items-center justify-center gap-xs px-md py-sm rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">photo_library</span>
            <span className="font-label text-label-sm" data-design-text-token="label-sm">Save 4 photos</span>
          </button>
          <button type="button" onClick={printLayout} className="inline-flex items-center justify-center gap-xs px-md py-sm rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">print</span>
            <span className="font-label text-label-sm" data-design-text-token="label-sm">Print layout</span>
          </button>
        </div>
      </footer>
    </div>
  )
}