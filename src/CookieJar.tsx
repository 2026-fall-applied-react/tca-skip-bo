import { useRef } from "react";

export const CookieJar: React.FC = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        className="cookie-trigger"
        aria-label="Grandma Swenson's Cookie Jar"
        onClick={() => dialogRef.current?.showModal()}
      >
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="12" cy="12" r="10" className="cookie-body" />
          <circle cx="8" cy="9" r="1.2" className="cookie-speck" />
          <circle cx="14.5" cy="7.5" r="1" className="cookie-speck" />
          <circle cx="16" cy="13" r="1.3" className="cookie-speck" />
          <circle cx="9.5" cy="15.5" r="1.1" className="cookie-speck" />
          <circle cx="13" cy="17" r="0.8" className="cookie-speck" />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        className="cookie-dialog"
        aria-labelledby="cookie-jar-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className="cookie-dialog-inner">
          <h2 id="cookie-jar-title" className="cookie-dialog-title">
            Grandma Swenson's Cookie Jar
          </h2>
          <p className="cookie-dialog-text">
            A little something sweet from Grandma Swenson. Every winner deserves
            a molasses cookie!
          </p>
          <button
            type="button"
            className="cookie-dialog-close"
            onClick={() => dialogRef.current?.close()}
          >
            Close
          </button>
        </div>
      </dialog>
    </>
  );
};
