'use client';

import { JSX } from 'react';
import { Field, ImageField, NextImage, Text, useSitecore } from '@sitecore-content-sdk/nextjs';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectCoverflow, Pagination } from 'swiper/modules';

interface TestimonialFields {
  Rating: Field<string>;
  Content: Field<string>;
  AuthorName: Field<string>;
  AuthorPosition: Field<string>;
  AuthorImage: ImageField;
}

export type TestimonialItemProps = {
  fields: TestimonialFields;
  name: string;
  url: string;
};

export type TestimonialsProps = {
  params: { [key: string]: string };
  fields: {
    items: TestimonialItemProps[];
  };
};

const StarRating = ({ item }: { item: TestimonialItemProps }): JSX.Element => {
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;

  const rating = item.fields?.Rating.value;
  const ratingField = isPageEditing && <Text field={item.fields?.Rating} />;

  if (!rating) return <></>;

  const maxStars = 5;
  const filledStars = Math.min(parseInt(rating), maxStars);
  const emptyStars = maxStars - filledStars;

  return (
    <div className="star-rating">
      {[...Array(filledStars)].map((_, index) => (
        <span key={index} className="star star-filled"></span>
      ))}
      {[...Array(emptyStars)].map((_, index) => (
        <span key={index} className="star star-empty"></span>
      ))}
      <span>{ratingField}</span>
    </div>
  );
};

const Testimonial = ({ item }: { item: TestimonialItemProps }): JSX.Element => {
  return (
    <div className="testimonial-item">
      <StarRating item={item} />
      <blockquote className="testimonial-content mt-5 mb-4">
        <Text field={item.fields.Content} />
      </blockquote>
      <div className="row align-items-center">
        <div className="col-auto">
          <NextImage
            field={item.fields.AuthorImage}
            className="author-image"
            width={100}
            height={100}
          />
        </div>
        <div className="col">
          <p className="author-name fs-4 fw-bold mb-1">
            <Text field={item.fields.AuthorName} />
          </p>
          <p className="author-position mb-0">
            <Text field={item.fields.AuthorPosition} />
          </p>
        </div>
      </div>
    </div>
  );
};

export const Default = (props: TestimonialsProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const testimonials = props.fields?.items;
  const sxaStyles = `${props.params?.styles || ''}`;

  return (
    <div className={`component testimonials ${sxaStyles}`} id={id ? id : undefined}>
      <div className="">
        <Swiper
          effect="coverflow"
          autoplay={{
            delay: 3000,
            disableOnInteraction: true,
          }}
          coverflowEffect={{
            rotate: 0,
            stretch: 0,
            depth: 0,
            modifier: 1,
          }}
          spaceBetween={0}
          slidesPerView={1}
          breakpoints={{
            992: {
              slidesPerView: 3,
            },
          }}
          pagination={{
            clickable: true,
          }}
          centeredSlides={true}
          loop={testimonials.length > 3}
          grabCursor={true}
          modules={[Autoplay, EffectCoverflow, Pagination]}
        >
          {testimonials?.map((item, i) => (
            <SwiperSlide key={`${item.url}${i}`}>
              <Testimonial key={item.url} item={item} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
};

/* EsteeLauderCompanies variant: Upcoming Events cards (day/month | title + calendar link) */
export const EsteeLauderCompanies = (props: TestimonialsProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const testimonials = props.fields?.items ?? [];
  const sxaStyles = `${props.params?.styles || ''}`;
  // Rating holds the calendar URL when it looks like a link (not a star rating).
  const calendarHref = (item: TestimonialItemProps): string => {
    const raw = String(item.fields?.Rating?.value || '').trim();
    return /^https?:\/\//i.test(raw) ? raw : 'https://www.elcompanies.com/en/investors/events-and-presentations';
  };

  return (
    <div
      className={`component testimonials variant-estee-lauder-companies ${sxaStyles}`}
      id={id ? id : undefined}
    >
      <div className="container">
        <div className="events-view-all">
          <a href="/investors/events-and-presentations">View all investor events. Click Here</a>
        </div>
        <Swiper
          spaceBetween={48}
          slidesPerView={1.15}
          breakpoints={{
            768: { slidesPerView: 2.1 },
            1200: { slidesPerView: 2.4 },
          }}
          grabCursor={true}
          modules={[Pagination]}
          pagination={{ clickable: true }}
        >
          {testimonials.map((item, i) => (
            <SwiperSlide key={`${item.url}${i}`}>
              <div className="event-card">
                <div className="event-date">
                  {item.fields?.AuthorName?.value ? (
                    <span className="event-day">
                      <Text field={item.fields.AuthorName} />
                    </span>
                  ) : null}
                  {item.fields?.AuthorPosition?.value ? (
                    <span className="event-month">
                      <Text field={item.fields.AuthorPosition} />
                    </span>
                  ) : null}
                </div>
                <div className="event-body">
                  {item.fields?.Content?.value ? (
                    <p className="event-title">
                      <a href={calendarHref(item)}>
                        <Text field={item.fields.Content} />
                      </a>
                    </p>
                  ) : null}
                  <a className="event-calendar" href={calendarHref(item)}>
                    Add to Your Calendar+
                  </a>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
};
