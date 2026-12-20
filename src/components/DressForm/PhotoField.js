"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { MAX_PHOTOS } from "@/data/dressOptions";
import { shrinkPhoto } from "@/utils/shrinkPhoto";
import { uploadPhoto } from "./uploadPhoto";
import styles from "./DressForm.module.css";

async function upload(file) {
  const formData = new FormData();
  formData.set("photo", await shrinkPhoto(file), "photo.jpg");
  const { url } = await uploadPhoto(formData);
  if (!url) throw new Error("The photo wasn't saved.");
  return url;
}

// Uploads photos as soon as they're chosen. The form then only sends their URLs.
export default function PhotoField({ initialPhotos, error, isUploading, onUploadingChange }) {
  const id = useId();
  const [photos, setPhotos] = useState(initialPhotos);
  const [problem, setProblem] = useState(null);
  const isFull = photos.length >= MAX_PHOTOS;
  // The form's error is about having no photos, so it goes once one is added.
  const message = problem || (photos.length === 0 && error);

  async function handleFiles(event) {
    const files = [...event.target.files];
    const allowed = files.slice(0, MAX_PHOTOS - photos.length);
    // Lets the same file be chosen again.
    event.target.value = "";

    setProblem(files.length > allowed.length ? `You can add up to ${MAX_PHOTOS} photos.` : null);
    onUploadingChange(true);
    for (const file of allowed) {
      try {
        const url = await upload(file);
        setPhotos((current) => [...current, url]);
      } catch {
        setProblem(`${file.name} couldn't be added. Try a JPEG or PNG photo.`);
      }
    }
    onUploadingChange(false);
  }

  function remove(url) {
    setPhotos((current) => current.filter((photo) => photo !== url));
  }

  function makeMain(url) {
    setPhotos((current) => [url, ...current.filter((photo) => photo !== url)]);
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Photos</h2>
      <p className={styles.muted}>The first photo is the main one on the site.</p>

      {photos.length > 0 && (
        <ul className={styles.photos}>
          {photos.map((url, index) => (
            <li key={url}>
              <input type="hidden" name="photos" value={url} />
              <div className={styles.photo}>
                <Image src={url} alt={`Photo ${index + 1}`} fill sizes="120px" />
              </div>
              {index === 0 ? (
                <p className={styles.mainPhoto}>Main photo</p>
              ) : (
                <button type="button" className={styles.textButton} onClick={() => makeMain(url)}>
                  Make main<span className={styles.hidden}> photo {index + 1}</span>
                </button>
              )}
              <button type="button" className={styles.textButton} onClick={() => remove(url)}>
                Remove<span className={styles.hidden}> photo {index + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className={styles.file}>
        <input
          id={id}
          type="file"
          accept="image/*"
          multiple
          disabled={isUploading || isFull}
          onChange={handleFiles}
          className={styles.fileInput}
        />
        <label htmlFor={id} className={styles.fileButton}>
          {isUploading ? "Adding photos…" : "Add photos"}
        </label>
      </div>
      {message && (
        <p role="alert" className={styles.error}>
          {message}
        </p>
      )}
    </section>
  );
}
