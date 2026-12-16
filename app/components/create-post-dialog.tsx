"use client";

import { useEffect, useRef, useState } from "react";
import type { Child } from "@/app/lib/children-data";
import {
  createFeedPostId,
  formatPostAudienceLabel,
  POST_TYPE_OPTIONS,
  type FeedPost,
  type PostKind,
} from "@/app/lib/feed-data";

type CreatePostFormValues = {
  selectedChildIds: string[];
  isWholeRoomSelected: boolean;
  kind: PostKind | null;
  description: string;
  imagePreviewUrl?: string;
};

type CreatePostFormErrors = {
  audience?: string;
  kind?: string;
  description?: string;
};

type CreatePostDialogProps = {
  open: boolean;
  onClose: () => void;
  onCreatePost: (post: FeedPost) => void;
  childrenList: Child[];
  existingPosts: FeedPost[];
  currentUser: { name: string; role: string; initial: string };
};

const INITIAL_FORM_VALUES: CreatePostFormValues = {
  selectedChildIds: [],
  isWholeRoomSelected: false,
  kind: null,
  description: "",
  imagePreviewUrl: undefined,
};

const POST_TYPE_BUTTON_STYLES: Record<
  PostKind,
  { selectedClassName: string; unselectedClassName: string }
> = {
  meal: {
    selectedClassName: "bg-[#9A7B1E] text-white",
    unselectedClassName: "bg-[#F6E7B8] text-[#9A7B1E]",
  },
  nap: {
    selectedClassName: "bg-[#7B5FC0] text-white",
    unselectedClassName: "bg-[#E7DCF6] text-[#7B5FC0]",
  },
  activity: {
    selectedClassName: "bg-[#2E89A6] text-white",
    unselectedClassName: "bg-[#D7EDF4] text-[#2E89A6]",
  },
  achievement: {
    selectedClassName: "bg-[#3E9B6C] text-white",
    unselectedClassName: "bg-[#CFEBD8] text-[#3E9B6C]",
  },
  mood: {
    selectedClassName: "bg-[#C56486] text-white",
    unselectedClassName: "bg-[#F9D2DE] text-[#C56486]",
  },
  photo: {
    selectedClassName: "bg-[#D9684A] text-white",
    unselectedClassName: "bg-[#FBD8CC] text-[#D9684A]",
  },
  announcement: {
    selectedClassName: "bg-[#4E72C8] text-white",
    unselectedClassName: "bg-[#CCD8F4] text-[#4E72C8]",
  },
};

function validateCreatePostForm(
  values: CreatePostFormValues,
): CreatePostFormErrors {
  const errors: CreatePostFormErrors = {};

  if (!values.isWholeRoomSelected && values.selectedChildIds.length === 0) {
    errors.audience = "Seleccioná un destinatario.";
  }

  if (!values.kind) {
    errors.kind = "Seleccioná un tipo de publicación.";
  }

  if (!values.description.trim()) {
    errors.description = "Escribí una descripción.";
  }

  return errors;
}

export function CreatePostDialog({
  open,
  onClose,
  onCreatePost,
  childrenList,
  existingPosts,
  currentUser,
}: CreatePostDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imagePreviewUrlRef = useRef<string | undefined>(undefined);
  const [values, setValues] = useState<CreatePostFormValues>(INITIAL_FORM_VALUES);
  const [errors, setErrors] = useState<CreatePostFormErrors>({});

  useEffect(() => {
    imagePreviewUrlRef.current = values.imagePreviewUrl;
  }, [values.imagePreviewUrl]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (imagePreviewUrlRef.current) {
        URL.revokeObjectURL(imagePreviewUrlRef.current);
      }
    };
  }, []);

  function revokePreviewImage() {
    if (imagePreviewUrlRef.current) {
      URL.revokeObjectURL(imagePreviewUrlRef.current);
      imagePreviewUrlRef.current = undefined;
    }
  }

  function resetForm() {
    revokePreviewImage();
    setValues(INITIAL_FORM_VALUES);
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  function handleDialogCancel(event: React.SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    handleClose();
  }

  function handleDialogClick(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      handleClose();
    }
  }

  function handleSelectWholeRoom() {
    setValues((current) => ({
      ...current,
      isWholeRoomSelected: !current.isWholeRoomSelected,
      selectedChildIds: [],
    }));
    if (errors.audience) {
      setErrors((current) => ({ ...current, audience: undefined }));
    }
  }

  function handleToggleChild(childId: string) {
    setValues((current) => {
      const isSelected = current.selectedChildIds.includes(childId);
      const nextSelectedChildIds = isSelected
        ? current.selectedChildIds.filter((id) => id !== childId)
        : [...current.selectedChildIds, childId];

      return {
        ...current,
        isWholeRoomSelected: false,
        selectedChildIds: nextSelectedChildIds,
      };
    });
    if (errors.audience) {
      setErrors((current) => ({ ...current, audience: undefined }));
    }
  }

  function handleSelectKind(kind: PostKind) {
    setValues((current) => ({ ...current, kind }));
    if (errors.kind) {
      setErrors((current) => ({ ...current, kind: undefined }));
    }
  }

  function handleDescriptionChange(
    event: React.ChangeEvent<HTMLTextAreaElement>,
  ) {
    const { value } = event.target;
    setValues((current) => ({ ...current, description: value }));
    if (errors.description) {
      setErrors((current) => ({ ...current, description: undefined }));
    }
  }

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    revokePreviewImage();
    const nextPreviewUrl = URL.createObjectURL(file);
    imagePreviewUrlRef.current = nextPreviewUrl;
    setValues((current) => ({ ...current, imagePreviewUrl: nextPreviewUrl }));
    event.target.value = "";
  }

  function handleRemoveImage() {
    revokePreviewImage();
    setValues((current) => ({ ...current, imagePreviewUrl: undefined }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateCreatePostForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0 || !values.kind) {
      return;
    }

    const selectedChildren = childrenList.filter((child) =>
      values.selectedChildIds.includes(child.id),
    );
    const audienceLabel = formatPostAudienceLabel(
      selectedChildren.map((child) => child.firstName),
      values.isWholeRoomSelected,
    );

    const post: FeedPost = {
      id: createFeedPostId(existingPosts),
      kind: values.kind,
      authorName: currentUser.name,
      authorInitial: currentUser.initial,
      authorColor: "bg-[#F2937A] text-white",
      timeLabel: "Ahora",
      publishedBy: "publicado por vos",
      audienceLabel,
      body: values.description.trim(),
      imageUrl: values.imagePreviewUrl,
      likes: 0,
      comments: 0,
    };

    // The object URL is intentionally kept alive for the created post image.
    imagePreviewUrlRef.current = undefined;
    setValues(INITIAL_FORM_VALUES);
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onCreatePost(post);
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleDialogCancel}
      onClick={handleDialogClick}
      className="m-auto w-[min(580px,calc(100vw-32px))] max-w-full rounded-3xl border border-[#ECE0D0] bg-[#FBF4EC] p-0 text-[#3F362E] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)] backdrop:bg-[#3F362E]/35 backdrop:backdrop-blur-[2px]"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="flex items-center justify-between gap-4 border-b border-[#ECE0D0] px-[26px] py-5">
          <button
            type="button"
            onClick={handleClose}
            className="text-[15px] font-bold text-[#94887B] transition-colors hover:text-[#6E6359]"
          >
            Cancelar
          </button>
          <h2 className="font-display text-[18px] font-semibold text-[#3F362E]">
            Nueva publicación
          </h2>
          <button
            type="submit"
            className="text-[15px] font-extrabold text-[#D9583C] transition-opacity hover:opacity-80"
          >
            Publicar
          </button>
        </div>

        <div className="px-[26px] py-6">
          <Field label="Para" error={errors.audience} required>
            <div className="flex flex-wrap gap-[9px]">
              {childrenList.map((child) => {
                const isSelected = values.selectedChildIds.includes(child.id);
                return (
                  <button
                    key={child.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleToggleChild(child.id)}
                    className={`flex items-center gap-2 rounded-full border-[1.5px] py-1.5 pr-3.5 pl-1.5 text-[14px] font-bold transition-colors ${
                      isSelected
                        ? "border-[#3F362E] bg-[#3F362E] text-white"
                        : "border-[#ECE0D0] bg-[#FFFDF9] text-[#6E6359] hover:bg-[#F6F0E7]"
                    }`}
                  >
                    <span
                      className={`flex size-[26px] items-center justify-center rounded-full font-display text-[13px] font-semibold ${child.avatarColor}`}
                    >
                      {child.initial}
                    </span>
                    {child.firstName}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={values.isWholeRoomSelected}
                onClick={handleSelectWholeRoom}
                className={`rounded-full border-[1.5px] px-4 py-1.5 text-[14px] font-bold transition-colors ${
                  values.isWholeRoomSelected
                    ? "border-[#3F362E] bg-[#3F362E] text-white"
                    : "border-[#ECE0D0] bg-[#FFFDF9] text-[#6E6359] hover:bg-[#F6F0E7]"
                }`}
              >
                Toda la sala
              </button>
            </div>
          </Field>

          <Field label="Tipo" error={errors.kind} required>
            <div className="flex flex-wrap gap-[9px]">
              {POST_TYPE_OPTIONS.map((option) => {
                const isSelected = values.kind === option.kind;
                const styles = POST_TYPE_BUTTON_STYLES[option.kind];
                return (
                  <button
                    key={option.kind}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectKind(option.kind)}
                    className={`rounded-full px-4 py-2 text-[13.5px] font-extrabold transition-all ${
                      isSelected
                        ? `${styles.selectedClassName} ring-2 ring-[#3F362E]/15 ring-offset-1`
                        : `${styles.unselectedClassName} hover:brightness-[0.98]`
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="Descripción" error={errors.description} required>
            <textarea
              id="post-description"
              name="description"
              value={values.description}
              onChange={handleDescriptionChange}
              placeholder="Contá cómo le fue hoy…"
              className={`min-h-[120px] w-full resize-y rounded-[14px] border bg-white px-4 py-[14px] text-[15px] leading-[1.5] text-[#3F362E] outline-none transition-colors placeholder:text-[#B6A99B] focus:border-[#F2A78E] ${
                errors.description ? "border-[#E7A9A2]" : "border-[#EADFD0]"
              }`}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? "post-description-error" : undefined}
            />
          </Field>

          <Field label="Fotos">
            <div className="flex flex-wrap gap-3">
              {values.imagePreviewUrl ? (
                <div className="relative size-24 overflow-hidden rounded-[14px] border border-[#ECE0D0] bg-[#F4ECE1]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
                  <img
                    src={values.imagePreviewUrl}
                    alt="Vista previa de la foto seleccionada"
                    className="size-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-[#3F362E]/75 text-[12px] font-bold text-white transition-colors hover:bg-[#3F362E]"
                    aria-label="Quitar foto"
                  >
                    ×
                  </button>
                </div>
              ) : null}

              <label className="flex size-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] text-[#B0A290] transition-colors hover:bg-[#EFE5D7]">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#C5503A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span className="text-[12px]">
                  {values.imagePreviewUrl ? "Cambiar" : "Agregar"}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleImageChange}
                  aria-label="Agregar foto"
                />
              </label>
            </div>
          </Field>
        </div>
      </form>
    </dialog>
  );
}

type FieldProps = {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
};

function Field({ label, error, required = false, children }: FieldProps) {
  return (
    <div className="mb-[22px] last:mb-0">
      <div className="mb-2.5 text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]">
        {label.toUpperCase()}
        {required ? <span className="sr-only"> (obligatorio)</span> : null}
      </div>
      {children}
      {error ? (
        <p
          id={label === "Descripción" ? "post-description-error" : undefined}
          className="mt-2 text-[13px] font-semibold text-[#C5413A]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
