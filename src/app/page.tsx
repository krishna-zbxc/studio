"use client";

import { useState, useEffect, useMemo } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { format } from 'date-fns';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { NoteForm } from "@/components/NoteForm";
import type { Note } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

type NoteFormData = Omit<Note, "id" | "createdAt" | "updatedAt">;

export default function Home() {
  const [isClient, setIsClient] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  useEffect(() => {
    setIsClient(true);
    setNotes([
      {
        id: '1',
        title: 'Welcome to Green Notes!',
        content: 'This is a simple and intuitive note-taking app for quickly jotting down thoughts. You can create new notes, edit existing ones, and delete them. Enjoy the calm and focused environment!',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
        updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
      {
        id: '2',
        title: 'My Shopping List',
        content: '- Almond milk\n- Avocados\n- Whole wheat bread\n- Green tea',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
    ]);
  }, []);

  const sortedNotes = useMemo(() => {
    return [...notes].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }, [notes]);

  const handleOpenSheet = (note: Note | null) => {
    setEditingNote(note);
    setIsSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
    setEditingNote(null);
  };

  const handleSaveNote = (data: NoteFormData) => {
    if (editingNote) {
      // Update existing note
      setNotes(
        notes.map((note) =>
          note.id === editingNote.id ? { ...note, ...data, updatedAt: new Date() } : note
        )
      );
    } else {
      // Create new note
      const newNote: Note = {
        id: crypto.randomUUID(),
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setNotes([newNote, ...notes]);
    }
    handleCloseSheet();
  };
  
  const handleDeleteClick = (note: Note) => {
    setNoteToDelete(note);
  };

  const handleConfirmDelete = () => {
    if (noteToDelete) {
      setNotes(notes.filter((note) => note.id !== noteToDelete.id));
      setNoteToDelete(null);
    }
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-sm">
          <div className="container mx-auto flex h-20 items-center justify-between p-4">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-10 w-28" />
          </div>
        </header>
        <main className="container mx-auto p-4 md:p-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="flex flex-col">
                <CardHeader>
                  <Skeleton className="h-6 w-3/4" />
                   <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent className="flex-grow">
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-5/6" />
                </CardContent>
                <CardFooter className="justify-end gap-2">
                  <Skeleton className="h-10 w-20" />
                  <Skeleton className="h-10 w-20" />
                </CardFooter>
              </Card>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-20 items-center justify-between p-4">
          <h1 className="text-2xl font-bold text-primary-foreground font-headline tracking-tight sm:text-3xl">
            Green Notes
          </h1>
          <Button onClick={() => handleOpenSheet(null)} variant="default" className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Plus className="mr-2 h-4 w-4" /> New Note
          </Button>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-6">
        {sortedNotes.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sortedNotes.map((note) => (
              <Card key={note.id} className="flex flex-col transition-all duration-300 ease-in-out hover:shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
                <CardHeader>
                  <CardTitle className="font-headline">{note.title}</CardTitle>
                  <CardDescription>
                    Updated {format(note.updatedAt, "PPp")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground line-clamp-6">
                    {note.content}
                  </p>
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenSheet(note)}
                  >
                    <Pencil className="mr-2 h-4 w-4" /> Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteClick(note)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 py-24 text-center">
            <h3 className="text-xl font-semibold tracking-tight text-muted-foreground">
              No notes yet
            </h3>
            <p className="text-muted-foreground">
              Click "New Note" to jot down your thoughts.
            </p>
          </div>
        )}
      </main>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="sm:max-w-lg">
          <SheetHeader>
            <SheetTitle className="font-headline">{editingNote ? "Edit Note" : "Create a New Note"}</SheetTitle>
            <SheetDescription>
              {editingNote ? "Make changes to your note." : "Fill in the details for your new note."}
            </SheetDescription>
          </SheetHeader>
          <div className="py-4">
             <NoteForm
                onSubmit={handleSaveNote}
                onCancel={handleCloseSheet}
                note={editingNote}
              />
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!noteToDelete} onOpenChange={(open) => !open && setNoteToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              note titled "{noteToDelete?.title}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
