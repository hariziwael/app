import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'

export default function PhotoReview() {
  const { code } = useParams()
  return (
    <div className="min-h-screen bg-light-surface flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-8 shadow-soft text-center">
        <div className="inline-flex items-center gap-sm text-light-on-surface mb-6">
          <span className="font-headline text-headline-md" data-design-text-token="headline-md">Pillowfort</span>
          <span className="text-light-primary text-title-lg" aria-hidden="true">♡</span>
        </div>
        <h1 className="font-headline text-headline-lg text-light-on-surface mb-2" data-design-text-token="headline-lg">Review your photos</h1>
        <p className="text-light-on-surface-variant mb-6">Room: <span className="font-mono text-light-primary">{code?.toUpperCase()}</span></p>
        <div className="aspect-[3/4] rounded-xl bg-blush-ribbon flex items-center justify-center text-light-on-surface-variant mb-6">photo grid</div>
        <Link to={`/room/${code}/strip`} className="block px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-soft hover:bg-light-primary-container active:scale-95 transition-transform duration-shutter-tap">
          View final strip
        </Link>
      </div>
    </div>
  )
}