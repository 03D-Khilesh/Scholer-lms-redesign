"use client";

import { memo } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  FileText,
  FileVideo,
  FolderOpen,
  MoreHorizontal,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import type { Module, Resource } from "../lib/course-datasets";

type ModuleCardProps = {
  mod: Module;
  index: number;
  isOpen: boolean;
  isProfessor: boolean;
  onToggle: (id: number) => void;
  onDeleteModule: (mod: Module) => void;
  onUpload: (moduleId: number) => void;
  onPublish: (moduleId: number) => void;
  onPreviewResource: (moduleTitle: string, resource: Resource) => void;
  onDeleteResource: (moduleId: number, resource: Resource) => void;
};

export const ModuleCard = memo(function ModuleCard({
  mod,
  index,
  isOpen,
  isProfessor,
  onToggle,
  onDeleteModule,
  onUpload,
  onPublish,
  onPreviewResource,
  onDeleteResource,
}: ModuleCardProps) {
  return (
    <article className="module-card">
      <div className="module-card-header">
        <button
          type="button"
          className="module-expand"
          onClick={() => onToggle(mod.id)}
          aria-expanded={isOpen}
        >
          <span className="module-number">{String(index + 1).padStart(2, "0")}</span>

          <span className="module-main-info">
            <span className="module-heading-line">
              <span className="module-title" role="heading" aria-level={3}>
                {mod.title}
              </span>
              <span className={`module-status ${mod.status.toLowerCase()}`}>{mod.status}</span>
            </span>
            <span className="module-desc">{mod.description}</span>
            <span className="module-resource-count">
              <FileText size={13} aria-hidden="true" />
              {mod.resources.length} learning materials
            </span>
          </span>

          <ChevronDown
            className={`module-chevron ${isOpen ? "rotated" : ""}`}
            size={19}
            aria-hidden="true"
          />
        </button>

        {isProfessor && (
          <div className="module-actions">
            <button
              type="button"
              className="delete-action"
              title="Delete module"
              aria-label={`Delete ${mod.title}`}
              onClick={() => onDeleteModule(mod)}
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
            <button type="button" title="More options" aria-label={`More options for ${mod.title}`}>
              <MoreHorizontal size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {isOpen && (
        <div className="module-resources">
          <div className="resource-heading">
            <div>
              <h4>Learning materials</h4>
              <span>Resources available in this module</span>
            </div>

            {isProfessor && (
              <button type="button" className="upload-button" onClick={() => onUpload(mod.id)}>
                <Upload size={15} aria-hidden="true" />
                Upload material
              </button>
            )}
          </div>

          {mod.resources.length === 0 ? (
            <div className="resource-empty">
              <FolderOpen size={21} aria-hidden="true" />
              <span>No materials have been added to this module yet.</span>
            </div>
          ) : (
            mod.resources.map((res) => (
              <div className="resource-row" key={res.id}>
                <div className="resource-file-icon" aria-hidden="true">
                  {res.type === "Video" ? <FileVideo size={19} /> : <FileText size={19} />}
                </div>

                <div className="resource-file-info">
                  <strong>{res.name}</strong>
                  <span>{res.type} · {res.size}</span>
                </div>

                <div className="resource-actions">
                  <button
                    type="button"
                    className="resource-open-button"
                    onClick={() => onPreviewResource(mod.title, res)}
                  >
                    {isProfessor ? "Preview" : "View material"}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </button>

                  {isProfessor && (
                    <button
                      type="button"
                      className="resource-delete-button"
                      title="Delete material"
                      aria-label={`Delete ${res.name}`}
                      onClick={() => onDeleteResource(mod.id, res)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}

          {isProfessor && (
            <div className="module-footer">
              <span>
                <Users size={14} aria-hidden="true" />
                Visible to enrolled students when published
              </span>

              {mod.status === "Draft" && (
                <button type="button" className="publish-button" onClick={() => onPublish(mod.id)}>
                  <Check size={15} aria-hidden="true" />
                  Publish module
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
});
