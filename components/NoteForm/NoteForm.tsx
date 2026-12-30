"use client";
import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createNote } from "@/lib/api";
import { tags, type NewNote } from "../../types/note";
import css from "./NoteForm.module.css";

interface NoteFormProps {
  onCancel: () => void;
  onCreated: () => void;
}
const schema = Yup.object({
  title: Yup.string()
    .trim()
    .min(3, "Use at least 3 characters.")
    .max(50, "Use at most 50 characters.")
    .required("Title is required."),
  content: Yup.string().max(500, "Use at most 500 characters."),
  tag: Yup.string().oneOf(tags).required("Select a tag."),
});
const initialValues: NewNote = { title: "", content: "", tag: "Todo" };
export default function NoteForm({ onCancel, onCreated }: NoteFormProps) {
  const client = useQueryClient();
  const create = useMutation({
    mutationFn: createNote,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["notes"] });
      onCreated();
    },
  });
  function submit(values: NewNote) {
    create.mutate({ ...values, title: values.title.trim() });
  }
  return (
    <Formik<NewNote>
      initialValues={initialValues}
      validationSchema={schema}
      onSubmit={submit}
    >
      <Form className={css.form}>
        <div className={css.formGroup}>
          <label htmlFor="title">Title</label>
          <Field
            id="title"
            type="text"
            name="title"
            className={css.input}
            autoFocus
          />
          <ErrorMessage name="title" className={css.error} component="span" />
        </div>
        <div className={css.formGroup}>
          <label htmlFor="content">Content</label>
          <Field
            as="textarea"
            id="content"
            name="content"
            rows={8}
            className={css.textarea}
          />
          <ErrorMessage name="content" className={css.error} component="span" />
        </div>
        <div className={css.formGroup}>
          <label htmlFor="tag">Tag</label>
          <Field as="select" id="tag" name="tag" className={css.select}>
            {tags.map((tag) => (
              <option value={tag} key={tag}>
                {tag}
              </option>
            ))}
          </Field>
          <ErrorMessage name="tag" className={css.error} component="span" />
        </div>
        {create.isError && (
          <p className={css.error} role="alert">
            Could not create the note. Please try again.
          </p>
        )}
        <div className={css.actions}>
          <button type="button" className={css.cancelButton} onClick={onCancel}>
            Cancel
          </button>
          <button
            type="submit"
            className={css.submitButton}
            disabled={create.isPending}
          >
            {create.isPending ? "Saving…" : "Create note"}
          </button>
        </div>
      </Form>
    </Formik>
  );
}
