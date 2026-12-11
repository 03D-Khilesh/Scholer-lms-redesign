"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Download, Pause, Play, X } from "lucide-react";
import type { Resource } from "../lib/course-datasets";

type ResourcePreviewModalProps = {
  moduleTitle: string;
  resource: Resource;
  liveUrl?: string;
  isProfessor: boolean;
  onClose: () => void;
};

export function ResourcePreviewModal({
  moduleTitle,
  resource,
  liveUrl,
  isProfessor,
  onClose,
}: ResourcePreviewModalProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(false);

  const cleanTitle = resource.name.replace(/\.[^.]+$/, "");
  const slides = [
    {
      heading: "01 · Overview & Learning Goals",
      points: [
        `Introduction to ${cleanTitle} within ${moduleTitle}.`,
        "Understand key terminology, core user problems, and evaluation criteria.",
        "Align design decisions with course rubric and accessibility standards.",
      ],
    },
    {
      heading: "02 · Core Concepts & Examples",
      points: [
        "Visual breakdown of real-world interface patterns and anti-patterns.",
        "Step-by-step walkthrough of hierarchy, spacing, and interaction states.",
        "Comparison of low-effort vs high-clarity design trade-offs.",
      ],
    },
    {
      heading: "03 · Practice & Key Takeaways",
      points: [
        "Apply the framework to your current semester project milestone.",
        "Self-check against the module critique checklist before submission.",
        "Bring questions or edge cases to the next studio review.",
      ],
    },
  ];

  const handleDownload = () => {
    const link = document.createElement("a");
    if (liveUrl) {
      link.href = liveUrl;
      link.download = resource.name;
      link.click();
      return;
    }

    const content = [
      "Course: User Interface Design (DESIGN 204)",
      `Module: ${moduleTitle}`,
      `Material: ${resource.name}`,
      `Type: ${resource.type} (${resource.size})`,
      "",
      "Summary Notes:",
      `- Core concepts and structured walkthrough for ${cleanTitle}.`,
      "- Review key design principles, examples, and module checklist before moving to the next section.",
    ].join("\n");

    const blobUrl = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
    link.href = blobUrl;
    link.download = `${cleanTitle}-notes.txt`;
    link.click();
    URL.revokeObjectURL(blobUrl);
  };

  return (
    <div
      className="module-modal-backdrop"
      onClick={onClose}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
    >
      <div
        className="module-modal preview-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-resource-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading preview-modal-header">
          <div className="preview-title-wrap">
            <span className="eyebrow">{moduleTitle}</span>
            <h2 id="preview-resource-title">{resource.name}</h2>
            <div className="preview-meta-pills">
              <span>{resource.type}</span>
              <span>{resource.size}</span>
              <span>{isProfessor ? "Instructor Preview" : "Student View"}</span>
            </div>
          </div>

          <button type="button" onClick={onClose} aria-label="Close preview">
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="preview-stage">
          {resource.type === "Video" ? (
            liveUrl ? (
              <video className="preview-video" controls src={liveUrl} />
            ) : (
              <div className="preview-video-sim">
                <button
                  type="button"
                  className="preview-play-button"
                  onClick={() => setVideoPlaying((playing) => !playing)}
                  aria-label={videoPlaying ? "Pause video preview" : "Play video preview"}
                >
                  {videoPlaying ? <Pause size={24} aria-hidden="true" /> : <Play size={24} aria-hidden="true" />}
                </button>
                <strong>{cleanTitle}</strong>
                <span>{videoPlaying ? "Playing preview" : "Paused"} · {resource.size}</span>
                <div className="preview-timeline">
                  <div className={videoPlaying ? "playing" : undefined} />
                </div>
              </div>
            )
          ) : resource.type === "PDF" && liveUrl ? (
            <iframe className="preview-pdf-frame" src={liveUrl} title={resource.name} />
          ) : resource.type === "PPTX" || resource.type === "PPT" ? (
            <div className="preview-slide-deck">
              <div className="preview-slide-card">
                <span className="eyebrow">SLIDE {slideIndex + 1} OF {slides.length}</span>
                <h3>{slides[slideIndex].heading}</h3>
                <ul>
                  {slides[slideIndex].points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
              <div className="preview-slide-controls">
                <button
                  type="button"
                  disabled={slideIndex === 0}
                  onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                >
                  <ChevronLeft size={15} aria-hidden="true" /> Previous
                </button>
                <span>{slideIndex + 1} / {slides.length}</span>
                <button
                  type="button"
                  disabled={slideIndex === slides.length - 1}
                  onClick={() => setSlideIndex((i) => Math.min(slides.length - 1, i + 1))}
                >
                  Next <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="preview-doc-sheet">
              <div className="preview-doc-badge">{resource.type} Document</div>
              <h3>{cleanTitle}</h3>
              <p>Prepared for <strong>{moduleTitle}</strong> · User Interface Design (DESIGN 204).</p>
              <div className="preview-doc-section">
                <strong>What&apos;s covered in this material</strong>
                <ul>
                  <li>Core concepts, terminology, and practical examples for {moduleTitle}.</li>
                  <li>Guided activity prompts and deliverables for student practice.</li>
                  <li>Self-review checklist aligned with weekly learning outcomes.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button type="button" className="modal-cancel" onClick={handleDownload}>
            <Download size={14} aria-hidden="true" /> {liveUrl ? "Download file" : "Download summary"}
          </button>
          <button type="button" className="module-primary-button" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
