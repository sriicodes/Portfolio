
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const photos = [
  { src: "/photography/image_01.jpg", alt: "Photography 1" },
  { src: "/photography/image_03.jpg", alt: "Photography 2" },
  { src: "/photography/image_04.jpg", alt: "Photography 3" },
  { src: "/photography/image_05.jpg", alt: "Photography 4" },
  { src: "/photography/image_07.jpg", alt: "Photography 5" },
  { src: "/photography/image_08.jpg", alt: "Photography 6" },
];

export default function Photography() {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);

  useEffect(() => {
    if (selectedImage === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedImage(null);
      }

      if (event.key === "ArrowLeft") {
        setSelectedImage((current) =>
          current === null
            ? null
            : (current - 1 + photos.length) % photos.length
        );
      }

      if (event.key === "ArrowRight") {
        setSelectedImage((current) =>
          current === null
            ? null
            : (current + 1) % photos.length
        );
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedImage]);

  const showPrevious = () => {
    setSelectedImage((current) =>
      current === null
        ? null
        : (current - 1 + photos.length) % photos.length
    );
  };

  const showNext = () => {
    setSelectedImage((current) =>
      current === null
        ? null
        : (current + 1) % photos.length
    );
  };

  return (
    <main className="photography-page">
      {/* PAGE HEADER */}
      <motion.header
        className="photography-header"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <span className="photography-breadcrumb">
          
        </span>

        <div className="photography-title-row">
          <div>
            <h1>Behind the lens</h1>
            <p>
              When she isn't coding, Sri captures little frames to unwind. Mostly on Mobile.
            </p>
          </div>

          <a
            href="https://vsco.co/srishtii-jpg/gallery"
            target="_blank"
            rel="noopener noreferrer"
            className="photography-vsco-link"
          >
            Find me on VSCO
            <ArrowUpRight size={16} />
          </a>
        </div>
      </motion.header>

      {/* PHOTO GALLERY */}
      <section className="photography-gallery-section">
        <div className="photography-gallery-heading">
          <h2>Gallery</h2>
          <span>{photos.length} photographs</span>
        </div>

        <div className="photography-gallery">
          {photos.map((photo, index) => (
            <motion.figure
              className="photography-gallery-item"
              key={photo.src}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.06 }}
              onClick={() => setSelectedImage(index)}
              role="button"
              tabIndex={0}
              aria-label={`Open photograph ${index + 1}`}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelectedImage(index);
                }
              }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading={index < 3 ? "eager" : "lazy"}
              />

              <figcaption>
                <span>
                  /frame_{String(index + 1).padStart(2, "0")}
                </span>
                <span>
                  {String(index + 1).padStart(2, "0")}
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* CONTACT BANNER */}
      <motion.a
        href="/contact"
        className="photography-contact-banner"
        whileHover={{ y: -2 }}
      >
        <span>
          Have something in mind, or just want to say hello?
        </span>

        <strong>
          Get in touch
          <ArrowUpRight size={17} />
        </strong>
      </motion.a>

      {/* IMAGE LIGHTBOX */}
      {selectedImage !== null && (
        <div
          className="photography-lightbox"
          onClick={() => setSelectedImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Photo preview"
        >
          <button
            className="photography-lightbox-close"
            onClick={() => setSelectedImage(null)}
            aria-label="Close preview"
          >
            <X size={23} />
          </button>

          <button
            className="photography-lightbox-arrow previous"
            onClick={(event) => {
              event.stopPropagation();
              showPrevious();
            }}
            aria-label="Previous image"
          >
            <ChevronLeft size={25} />
          </button>

          <img
            src={photos[selectedImage].src}
            alt={photos[selectedImage].alt}
            className="photography-lightbox-image"
            onClick={(event) => event.stopPropagation()}
          />

          <button
            className="photography-lightbox-arrow next"
            onClick={(event) => {
              event.stopPropagation();
              showNext();
            }}
            aria-label="Next image"
          >
            <ChevronRight size={25} />
          </button>

          <span className="photography-lightbox-count">
            {String(selectedImage + 1).padStart(2, "0")} /{" "}
            {String(photos.length).padStart(2, "0")}
          </span>
        </div>
      )}
    </main>
  );
}
