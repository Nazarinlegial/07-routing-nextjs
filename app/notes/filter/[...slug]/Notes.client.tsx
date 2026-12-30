"use client";
import type { NoteTag } from "@/types/note";
interface NotesClientProps {
  tag?: NoteTag;
}
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDebouncedCallback } from "use-debounce";
import { fetchNotes } from "@/lib/api";
import SearchBox from "@/components/SearchBox/SearchBox";
import Pagination from "@/components/Pagination/Pagination";
import NoteList from "@/components/NoteList/NoteList";
import Modal from "@/components/Modal/Modal";
import NoteForm from "@/components/NoteForm/NoteForm";
import css from "./NotesPage.module.css";

export default function NotesClient({ tag }: NotesClientProps) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const handleSearch = useDebouncedCallback((value: string) => {
    setSearch(value.trim());
    setPage(1);
  }, 350);
  const { data, isLoading, isError, isPlaceholderData, refetch } = useQuery({
    queryKey: ["notes", tag, search, page],
    queryFn: ({ signal }) =>
      fetchNotes({ page, perPage: 12, tag, search, signal }),
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1] === tag &&
      previousQuery?.queryKey[2] === search
        ? previousData
        : undefined,
  });
  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox onSearch={handleSearch} />
        {data && data.totalPages > 1 && (
          <Pagination
            totalPages={data.totalPages}
            page={page}
            onChange={setPage}
          />
        )}
        <button
          className={css.button}
          type="button"
          onClick={() => setShowForm(true)}
        >
          Create note +
        </button>
      </header>
      {isLoading && <p role="status">Loading notes…</p>}
      {isError && (
        <p role="alert">
          Could not load notes.{" "}
          <button type="button" onClick={() => void refetch()}>
            Try again
          </button>
        </p>
      )}
      {data && data.notes.length > 0 && (
        <NoteList
          notes={data.notes}
          isPlaceholderData={isPlaceholderData}
          onPageEmpty={() => setPage((current) => Math.max(1, current - 1))}
        />
      )}
      {data?.notes.length === 0 && !isError && (
        <p role="status">No notes found.</p>
      )}
      {showForm && (
        <Modal onClose={() => setShowForm(false)}>
          <NoteForm
            onCancel={() => setShowForm(false)}
            onCreated={() => {
              setShowForm(false);
              setPage(1);
            }}
          />
        </Modal>
      )}
    </div>
  );
}
