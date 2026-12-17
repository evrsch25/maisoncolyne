import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Photo from './Photo';
import AwardCaption from './AwardCaption';

const Lightbox = ({ photos, current, onChange, onClose }) => {
  const dialog = useRef(null);
  const index = photos.findIndex((p) => p._id === current._id);
  const go = (step) => onChange(photos[(index + step + photos.length) % photos.length]);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }}
      aria-label="Photographie agrandie"
      className="m-0 w-screen h-[100dvh] max-w-none max-h-none bg-ink text-ivory"
    >
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between px-4 h-14 shrink-0">
          <span className="caption tabular-nums">{index + 1} / {photos.length}</span>
          <button type="button" onClick={() => dialog.current.close()} className="p-3 -mr-3" aria-label="Fermer">
            <X size={22} strokeWidth={1.5} />
          </button>
        </div>
        <div className="flex-1 min-h-0 px-4 md:px-20">
          <Photo key={current._id} src={current.image} alt={current.title || ''} priority className="w-full h-full object-contain" />
        </div>
        <div className="flex items-center justify-between gap-4 px-4 py-4 min-h-[5rem] shrink-0">
          <button type="button" onClick={() => go(-1)} className="p-3 -ml-3" aria-label="Photographie précédente">
            <ChevronLeft size={26} strokeWidth={1.25} />
          </button>
          <div className="text-center">
            {current.titree ? (
              <AwardCaption photo={current} />
            ) : (
              current.title && <p className="font-display text-xl">{current.title}</p>
            )}
          </div>
          <button type="button" onClick={() => go(1)} className="p-3 -mr-3" aria-label="Photographie suivante">
            <ChevronRight size={26} strokeWidth={1.25} />
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default Lightbox;
