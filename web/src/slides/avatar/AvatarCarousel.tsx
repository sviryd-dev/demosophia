import { useRef, useState } from 'react';
import { FreeMode } from 'swiper/modules';
import { Swiper, SwiperSlide, type SwiperClass } from 'swiper/react';
import type { Avatar } from '@/shared/types';
import 'swiper/css';
import './AvatarCarousel.css';

type Props = {
  label: string;
  items: Avatar[];
  selectedId: string;
  onSelect: (id: string) => void;
};

export function AvatarCarousel({ label, items, selectedId, onSelect }: Props) {
  const swiperRef = useRef<SwiperClass | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  function syncNav(swiper: SwiperClass) {
    setCanPrev(!swiper.isBeginning);
    setCanNext(!swiper.isEnd);
  }

  return (
    <div className={`avatar-carousel avatar-carousel--${label === 'Female' ? 'w' : 'm'}`}>
      <div className="avatar-carousel__row">
        <button
          className="avatar-carousel__btn"
          type="button"
          aria-label={`${label} previous`}
          disabled={!canPrev}
          onClick={() => swiperRef.current?.slidePrev()}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path
              d="M10 3 5 8l5 5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <Swiper
          className="avatar-carousel__swiper"
          modules={[FreeMode]}
          slidesPerView="auto"
          spaceBetween={10}
          freeMode={{ enabled: true, momentumRatio: 0.65 }}
          watchOverflow
          role="listbox"
          aria-label={label}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
            syncNav(swiper);
          }}
          onSlideChange={syncNav}
          onReachBeginning={syncNav}
          onReachEnd={syncNav}
          onFromEdge={syncNav}
          onResize={syncNav}
        >
          {items.map((item) => {
            const active = selectedId === item.id;
            return (
              <SwiperSlide key={item.id} className="avatar-carousel__slide">
                <button
                  type="button"
                  className={`avatar-tile${active ? ' is-active' : ''}`}
                  role="option"
                  aria-selected={active}
                  aria-label={item.label}
                  title={item.label}
                  onClick={() => onSelect(item.id)}
                >
                  <img src={item.image} alt={item.label} draggable={false} />
                </button>
              </SwiperSlide>
            );
          })}
        </Swiper>
        <button
          className="avatar-carousel__btn"
          type="button"
          aria-label={`${label} next`}
          disabled={!canNext}
          onClick={() => swiperRef.current?.slideNext()}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path
              d="M6 3l5 5-5 5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
